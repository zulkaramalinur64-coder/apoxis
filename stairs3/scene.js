// ================= THREE STAIRS — MOTIVATION sprints and burns out, OBSESSION crawls until he breaks, DISCIPLINE walks to the top. 18 s, drop at 8.5 =================
renderer.toneMappingExposure = 1.2; const BLOOMK = 0.6; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.62, STH = 0.36, NS = 26, LW = 1.45, LG = 0.5, TOPX = NS * STW, TOPY2 = NS * STH;
const T_GO = 0.8, DROP = 8.5, T_TOP = 15.0, TEND = 18;
const LANES = { O: LW + LG, D: 0, M: -(LW + LG) };   // z of each staircase (OBSESSION left, MOTIVATION right as seen from camera)
scene.background = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#020203'); gr.addColorStop(0.6, '#08080c'); gr.addColorStop(1, '#120709'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.3})`; g.fillRect(Math.random() * w, Math.random() * h * 0.7, 1, 1); } });
scene.fog = new THREE.FogExp2(0x060508, 0.03);
// ---------- three staircases ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#3a3a42'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); cracks(g, w, h, 4, 'rgba(0,0,0,.35)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT }), wallM = std(0x1b1c22, 0.9);
const LCOL = { O: 0xb45aff, D: 0xff2a3d, M: 0xffa030 };
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 84px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(String(n), w / 2, h / 2 + 6); });
const NUMS = []; for (let i = 1; i <= NS; i++) NUMS[i] = new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true, toneMapped: false });
const EDGE = {}; for (const k in LANES) EDGE[k] = EM(LCOL[k], 1.6);
for (const k in LANES) { const z = LANES[k];
  for (let i = 1; i <= NS; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, 0.5, LW), stoneM); b.position.y = -0.25; b.castShadow = b.receiveShadow = true; g.add(b);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, LW), EDGE[k]); e.position.set(-STW / 2, 0, 0); g.add(e);
    if (k === 'D' || i % 5 === 0) { const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), NUMS[i]); nm.rotation.y = -Math.PI / 2; nm.position.set(-STW / 2 - 0.005, -0.2, LW / 2 - 0.25); g.add(nm); }
    g.position.set((i - 0.5) * STW, i * STH, z); scene.add(g); } }
// dividers between lanes, base, top landing
for (const z of [(LANES.O + LANES.D) / 2, (LANES.D + LANES.M) / 2]) { const L = Math.hypot(TOPX, TOPY2); const w = new THREE.Mesh(new THREE.BoxGeometry(L + 0.6, 0.5, LG * 0.6), wallM); w.position.set(TOPX / 2, TOPY2 / 2 + 0.0, z); w.rotation.z = Math.atan2(TOPY2, TOPX); w.castShadow = w.receiveShadow = true; scene.add(w); }
{ const W3 = 3 * LW + 2 * LG + 1; const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.6, W3), stoneM); base.position.set(-2.5, -0.3, 0); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, W3), stoneM); top.position.set(TOPX + 3, TOPY2 - 0.3, 0); top.receiveShadow = true; scene.add(top);
  const te = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, W3), EM(0xffffff, 1.2)); te.position.set(TOPX, TOPY2, 0); scene.add(te);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.4, 30, 40), std(0x0c0c10, 0.95)); back.position.set(TOPX + 9, TOPY2, 0); scene.add(back); }
// obsession's red marks (hand / knee prints that stay on the steps)
const MARKM = new THREE.MeshBasicMaterial({ color: 0xff2a3d, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false });
const MARKS = []; for (let i = 6; i <= NS; i++) for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.05 + 0.04 * rnd(i * 7 + j), 10), MARKM); m.rotation.x = -Math.PI / 2; m.position.set((i - 0.5) * STW + (rnd(i * 3 + j) - 0.5) * 0.35, i * STH + 0.004, LANES.O + (rnd(i * 5 + j) - 0.5) * 0.5); m.visible = false; m.userData.s = i; scene.add(m); MARKS.push(m); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8a90b8, 0x100808, 0.45); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xe6ecff, 1.4); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const LL = {}; for (const k in LANES) { LL[k] = new THREE.PointLight(LCOL[k], 8, 6, 1.5); scene.add(LL[k]); }
const SPOTL = new THREE.SpotLight(0xffffff, 0, 40, 0.28, 0.5, 1.2); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
const coneM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
{ const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); coneM.map = coneM.alphaMap = new THREE.CanvasTexture(cv); }
const CONEM = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.4, 12, 32, 1, true), coneM); scene.add(CONEM);
// ---------- characters ----------
const DIS = hero, OBS = makeChar(false), MOT = makeChar(false); setBulk(OBS, 0.1); setBulk(MOT, 0.1);
OBS.glowCol = 'rgba(190,100,255,0.75)'; MOT.glowCol = 'rgba(255,160,40,0.8)'; ALL = [DIS, OBS, MOT]; for (const c of ALL) { c.root.scale.setScalar(1.15); c.sz = 1.15; c.armDepth = true; }
const hx = (a, b, t) => { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, '0')).join(''); };
const OUTFIT = new Map([[DIS, { torso: '#1f2129', sl: '#1f2129', sl2: '#1f2129', pants: '#15161c', shoe: '#ffffff', trim: '#ff2a3d' }], [OBS, { torso: '#5a2a9e', sl: '#5a2a9e', sl2: '#5a2a9e', pants: '#2e1752', shoe: '#e8e0ff', trim: '#d9b8ff' }], [MOT, { torso: '#ff8a1e', sl: '#ff8a1e', sl2: null, pants: null, shorts: '#27324a', shoe: '#ffcf3a', trim: '#ffffff' }]]);
function dressAll() { for (const [c, o] of OUTFIT) { const g = c.grey || 0, G = '#74777e'; c.torsoCol = hx(o.torso, G, g); c.sleeveCol = hx(o.sl, G, g); c.sleeveCol2 = o.sl2 ? hx(o.sl2, G, g) : null; c.pantsCol = o.pants ? hx(o.pants, G, g) : null; c.pantsW = 1.06; c.shortsCol = o.shorts ? hx(o.shorts, G, g) : null; c.shoeCol = hx(o.shoe, '#9a9da3', g); c.trimCol = hx(o.trim, '#9a9da3', g); } }
for (const c of ALL) c.dress = (P, k, ol) => { const N = P.neck, Pv = P.pel; const dx = Pv.x - N.x, dy = Pv.y - N.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const at = (tt, o) => [N.x + ux * len * tt + nx * o, N.y + uy * len * tt + ny * o];
  octx.save(); octx.lineCap = 'round'; octx.strokeStyle = c.trimCol; octx.lineWidth = 0.018 * k;
  if (c === DIS) { for (const sg of [-1, 1]) { octx.beginPath(); octx.moveTo(...at(0.03, sg * 0.04 * k)); octx.lineTo(...at(0.24, sg * 0.05 * k)); octx.stroke(); } octx.beginPath(); octx.moveTo(...at(0.9, -0.12 * k)); octx.lineTo(...at(0.9, 0.12 * k)); octx.stroke(); }
  if (c === OBS) { octx.beginPath(); octx.moveTo(...at(0.02, 0)); octx.lineTo(...at(0.95, 0)); octx.stroke(); }
  if (c === MOT) { octx.font = `900 ${Math.round(0.11 * k)}px Inter, sans-serif`; const ang = Math.atan2(uy, ux) - Math.PI / 2, [cx, cy] = at(0.42, 0); octx.translate(cx, cy); octx.rotate(ang); octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c.trimCol; octx.fillText('HYPE', 0, 0); }
  octx.restore(); };
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.35) / 0.3))); };
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const FLOP = { lean: 1.45, head: 0.2, py: -0.62, L: [0.2, -0.3, 0.2], R: [0.1, -0.2, 0.2], aL: [2.6, 0.4, 0.2, 0], aR: [2.4, 0.5, 0.3, 0] };
// DISCIPLINE: steady, same pace the whole way
function disS(t) { if (t < T_GO) return 0; if (t < T_TOP - 0.3) return NS * (t - T_GO) / (T_TOP - 0.3 - T_GO); return lerp(NS, NS + 2.2, ease(prog(t, T_TOP - 0.3, T_TOP + 0.7))); }
// MOTIVATION: explodes off the start, fades, sits, gives up at the drop
const M_SLOW = 3.6, M_SIT = 5.4; function motS(t) { if (t < T_GO) return 0; if (t < M_SLOW) return 3.4 * (t - T_GO); if (t < M_SIT) return 3.4 * (M_SLOW - T_GO) + 1.6 * (t - M_SLOW) - 0.4 * (t - M_SLOW) ** 2; return motS(M_SIT - 0.001); }
const battery = t => 1 - prog(t, T_GO, M_SIT);
// OBSESSION: frantic run, trips, then crawls on hands and knees, bleeding red, collapses two steps from the top
const O_TRIP = 2.6, T_CRACK = 2.86, O_SLID = 3.3, O_CRAWL = 4.2, O_WIN = 13.9, O_UP = O_WIN + 0.15;
function obsS(t) { if (t < T_GO) return 0; if (t < O_TRIP) return 2.9 * (t - T_GO); const s0 = 2.9 * (O_TRIP - T_GO); if (t < O_SLID) return lerp(s0, 3.0, easeOut(prog(t, O_TRIP + 0.1, O_SLID))); if (t < O_CRAWL) return 3.0;
  if (t < DROP) return 3.0 + 1.6 * (t - O_CRAWL); const sD = 3.0 + 1.6 * (DROP - O_CRAWL); if (t < O_WIN) return Math.min(NS, sD + 3.0 * (t - DROP)); return lerp(NS, NS + 1.4, ease(prog(t, O_UP, O_UP + 0.8))); }
const CRAWLS = (ph, k = 1) => { const s = Math.sin(ph), c2 = Math.cos(ph); return { lean: 1.0 + 0.05 * c2, head: -0.7, py: 0, L: [0.15 - 0.42 * s * k, -1.55 + 0.3 * Math.max(0, s) * k, 0.12], R: [-0.42 + 0.05 * s * k, 0.5 + 0.06 * c2 * k, 0.2],
  aL: [1.12 + 0.45 * s * k, 0.15, 0.3 - 0.3 * Math.max(0, s) * k, 0], aR: [1.12 - 0.45 * s * k, 0.15, 0.3 - 0.3 * Math.max(0, -s) * k, 0] }; };
const BROKE = t => ({ ...PRONE, head: -0.6 + 0.05 * Math.sin(t * 30), L: [0.3, -0.8, 0.12], R: [-0.3, 0.6, 0.2], aL: [2.2, 0.4, 0.6, 0], aR: [1.6, 0.6, 1.4, 0] });
const WINP = t => ({ lean: -0.3, head: 0.25, py: 0, L: [1.25, -0.9, 0.12], R: [1.5, 0.05, 0.25], aL: [-0.75, 0.3, 0.15, 0], aR: [0.35, 2.6 + 0.08 * Math.sin(t * 5), 0, 0.3] }); /* collapsed sitting on the landing, broken leg straight, fist up */
function placeAll(t) {
  for (const c of ALL) c.tagA = 1;
  { const c = DIS; c.tag = 'DISCIPLINE'; c.tagCol = RED; c.glowK = 0.45 + 0.4 * prog(t, T_TOP, T_TOP + 0.6); const s = disS(t); let pose = gaitPose(t * 6.8, false); pose.lean = 0.16; pose.head = -0.05;
    if (t < T_GO) pose = { ...STAND, head: -0.1 }; if (t > T_TOP + 0.7) pose = { ...STAND, head: -0.2, lean: -0.03 };
    runAt(c, xOf(s) - 0.9 * (1 - prog(t, 0, T_GO)), LANES.D, pose, t > T_TOP + 0.7 ? nrm3([-0.4, 0, 1]) : [1, 0, 0], yOf(s)); }
  { const c = MOT; c.tag = 'MOTIVATION'; c.tagCol = '#ffb030'; const s = motS(t); const b = battery(t); c.aura = t < M_SIT ? Math.max(0.12, b) * (t < M_SLOW ? 1 : 0.6 + 0.4 * Math.sin(t * 40)) : 0; c.bat = b;
    let pose; if (t < T_GO) pose = { ...STAND, lean: 0.2, aL: [0.3, 0.3, 1.6, 0], aR: [0.3, 0.3, 1.6, 0] }; else if (t < M_SLOW) { pose = gaitPose(t * 12, true); pose.lean = 0.35; } else if (t < M_SIT) pose = mixPose(gaitPose(t * 5, false), TIRED(t), prog(t, M_SLOW, M_SIT));
    else if (t < DROP) pose = { ...SITG(t), head: 0.35 }; else pose = mixPose({ ...SITG(t), head: 0.35 }, { ...SITP, lean: -0.6, head: -0.2 }, ease(prog(t, DROP, DROP + 0.5)));
    c.glowCol = c.aura > 0.05 ? 'rgba(255,150,30,0.85)' : 'rgba(255,255,255,0.2)'; c.glowK = 0.3 + 0.6 * c.aura; c.grey = prog(t, DROP, DROP + 0.8) * 0.85;
    if (t > DROP && !CLEAN) { c.tag = 'OUT OF FUEL'; c.tagCol = t > DROP + 0.7 ? '#a8adb4' : '#fff'; c.tagA = win(t, DROP, TEND, 0.25); }
    runAt(c, xOf(s) - 1.7 * (1 - prog(t, 0, T_GO)) - (t > M_SIT ? 0.15 : 0), LANES.M, pose, t > M_SIT ? nrm3([-0.3, 0, 1]) : [1, 0, 0], yOf(s) - (t > M_SIT ? 0.1 : 0)); }
  { const c = OBS; c.tag = 'OBSESSION'; c.tagCol = '#c58cff'; const s = obsS(t); const z = LANES.O; c.glowK = 0.45;
    if (t < T_GO) runAt(c, xOf(0) - 1.4 * (1 - prog(t, 0, T_GO)), z, { ...STAND, lean: 0.25, head: 0.1 }, [1, 0, 0], 0);
    else if (t < O_TRIP) { const p = gaitPose(t * 13, true); p.lean = 0.5; p.head = -0.25; runAt(c, xOf(s), z, p, [1, 0, 0], yOf(s)); }
    else if (t < O_SLID) { const u = ease(prog(t, O_TRIP, O_TRIP + 0.3)); pelAt(c, [xOf(s), STH * s + lerp(0.5, 0.16, u), z], t < T_CRACK ? mixPose(FLAIL_P, PRONE, u) : BROKE(t), [1, 0, 0], nrm3([lerp(0, -0.85, u), lerp(1, 0.45, u), 0])); }
    else if (t < O_UP) { const k = t < O_CRAWL ? 0 : (t < DROP ? 1 : 1.25); const ph = t < DROP ? (t - O_CRAWL) * 2 * Math.PI * 0.8 : (DROP - O_CRAWL) * 2 * Math.PI * 0.8 + (t - DROP) * 2 * Math.PI * 1.5;
      const into = ease(prog(t, O_SLID, O_CRAWL)); const pose = t < O_CRAWL ? mixPose(BROKE(t), CRAWLS(0, 0), into) : CRAWLS(ph, k);
      const bob = 0.03 * Math.abs(Math.sin(ph)); pelAt(c, [xOf(s) - 0.05, STH * s + 0.33 + bob - 0.2 * (1 - into), z], pose, [1, 0, 0], t < O_CRAWL ? nrm3([lerp(-0.85, 0, into), lerp(0.45, 1, into), 0]) : [0, 1, 0]);
      c.glowK = 0.4 + 0.25 * Math.sin(t * 9) ** 2 + (t > DROP ? 0.25 * prog(t, DROP, DROP + 0.4) : 0); }
    else { const K0 = O_UP + 0.8, u = ease(prog(t, K0, K0 + 0.5)); const ph = (DROP - O_CRAWL) * 2 * Math.PI * 0.8 + (Math.min(t, K0) - DROP) * 2 * Math.PI * 1.5;
      const pose = t < K0 ? CRAWLS(ph, 1.0) : mixPose(CRAWLS(ph, 1.0), WINP(t), u); c.glowK = 0.7;
      const f = t < K0 ? [1, 0, 0] : nrm3([1 - 0.5 * u, 0, 0.7 * u]); pelAt(c, [xOf(s) - 0.05 + 0.2 * u, TOPY2 + lerp(0.33, 0.14, u), z], pose, f, [0, 1, 0]); } }
  dressAll(); }
function worldAnim(t) { const s = obsS(t); for (const m of MARKS) m.visible = t > O_CRAWL && s > m.userData.s - 0.2 && m.userData.s < NS; }
// ---------- camera: low front-left, looking up the three staircases ----------
const FX = smoothTable(t => { const d = xOf(disS(t)); if (t < 5) return lerp(d, xOf(Math.max(motS(t), obsS(t))), 0.5); if (t < 10) return lerp(d, xOf(motS(t)), 0.6 * win(t, 6, 10, 1.2)); return Math.min(lerp(d, xOf(obsS(t)), 0.5) - 0.3, TOPX + 0.4); }, 30);
function CAMF(t) { const fx2 = tb(FX, t); const fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); const end = ease(prog(t, O_WIN - 0.5, TEND)); const dp = ease(prog(t, DROP - 0.2, DROP + 0.6));
  const back = lerp(6.8, 3.4, dp) - 0.6 * end, side = lerp(6.2, 8.4, dp) - 1.4 * end;
  return { cp: [fx2 - back, fy + lerp(3.6, 4.4, dp) + 0.2 * end, side], look: [fx2 + lerp(1.2, 0.2, dp) + 0.8 * end, fy + 0.5, 0.2], fov: 50 }; }
const KX2 = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { KX2(c, P, r, k, ol); const t = T_;
  if (c === OBS && t > T_CRACK) { const a = P.kR, b = P.fR; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const d = t - T_CRACK, pop = Math.exp(-d * 3);
    octx.save(); octx.lineJoin = 'miter'; octx.lineCap = 'round';
    const zz = (w, col, sc) => { octx.strokeStyle = col; octx.lineWidth = w; octx.beginPath(); for (let i = -3; i <= 3; i++) { const o = (i % 2 ? 1 : -1) * 0.035 * k * sc; const px = mx + nx * i * 0.03 * k * sc + dx / L * o, py = my + ny * i * 0.03 * k * sc + dy / L * o; i === -3 ? octx.moveTo(px, py) : octx.lineTo(px, py); } octx.stroke(); };
    const g = octx.createRadialGradient(mx, my, 0, mx, my, r * (1.2 + 2 * pop)); g.addColorStop(0, `rgba(255,42,61,${0.35 + 0.25 * Math.sin(t * 8) ** 2 + 0.4 * pop})`); g.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = g; octx.fillRect(mx - r * 4, my - r * 4, r * 8, r * 8);
    zz(0.03 * k, DARK, 1 + pop); zz(0.014 * k, d < 0.6 ? '#ffffff' : '#ff4a5a', 1 + pop);
    if (d < 1.0 && !CLEAN) { const s2 = 1 + 0.5 * Math.exp(-d * 8); octx.translate(mx + nx * r * 1.6, my - r * 2.2); octx.rotate(-0.15); octx.scale(s2, s2); octx.font = `900 ${Math.round(0.22 * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
      octx.globalAlpha = 1 - prog(d, 0.7, 1.0); octx.lineWidth = 0.05 * k; octx.strokeStyle = DARK; octx.strokeText('CRACK!', 0, 0); octx.fillStyle = '#ffffff'; octx.fillText('CRACK!', 0, 0); }
    octx.restore(); }
  if (c.aura > 0.02) { octx.save(); octx.globalCompositeOperation = 'lighter'; const cx = (P.head.x + P.pel.x) / 2, cy = (P.head.y + P.pel.y) / 2; const R0 = r * 4.2;
    const g = octx.createRadialGradient(cx, cy, r * 0.5, cx, cy, R0); g.addColorStop(0, `rgba(255,170,40,${0.35 * c.aura})`); g.addColorStop(1, 'rgba(255,80,0,0)'); octx.fillStyle = g; octx.fillRect(cx - R0, cy - R0, R0 * 2, R0 * 2);
    for (let i = 0; i < 7; i++) { const p = (t * 2.2 + i / 7) % 1, a = (rnd(i) - 0.5) * 1.6; const fx = cx + Math.sin(a) * r * 1.6 + Math.sin(t * 9 + i) * r * 0.2, fy = cy + r * 1.5 - p * r * 5; const rr = r * (0.9 - 0.7 * p);
      const gg = octx.createRadialGradient(fx, fy, 0, fx, fy, rr); gg.addColorStop(0, `rgba(255,230,140,${0.8 * (1 - p) * c.aura})`); gg.addColorStop(1, 'rgba(255,90,0,0)'); octx.fillStyle = gg; octx.fillRect(fx - rr, fy - rr, rr * 2, rr * 2); } octx.restore(); }
  if (c === MOT && T_ > 0.5 && T_ < M_SIT + 1 && !CLEAN) { const w = r * 2.6, h = r * 0.5, x = P.head.x - w / 2, y = P.head.y - r - 0.42 * k; const b = c.bat; octx.save(); octx.globalAlpha = 1 - prog(T_, M_SIT + 0.4, M_SIT + 1);
    octx.fillStyle = 'rgba(0,0,0,.75)'; octx.strokeStyle = '#fff'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x, y, w, h, h / 3); octx.fill(); octx.stroke(); octx.fillRect(x + w, y + h * 0.25, h * 0.25, h * 0.5);
    octx.fillStyle = b > 0.5 ? '#3ad07a' : b > 0.2 ? '#ffcf3a' : (Math.sin(T_ * 20) > 0 ? '#ff2a3d' : '#600'); octx.fillRect(x + 3, y + 3, Math.max(0, (w - 6) * b), h - 6); octx.restore(); }
  if (false) { octx.save(); for (let i = 0; i < 3; i++) { const p = (T_ * 1.7 + i / 3) % 1; octx.globalAlpha = 0.9 * (1 - p); octx.fillStyle = '#ff2a3d'; octx.beginPath(); octx.arc(P.head.x + (i - 1) * r * 0.5, P.head.y + r * (0.6 + 1.4 * p), r * 0.12, 0, 7); octx.fill(); } octx.restore(); } };
function events(t) { if (t > O_TRIP && t < O_TRIP + 1) fx.push(['dust', xOf(obsS(O_TRIP)), yOf(obsS(O_TRIP)), LANES.O, O_TRIP + 0.3, 0.6, '120,110,130']);
  if (t > M_SIT && t < M_SIT + 1) fx.push(['dust', xOf(motS(M_SIT)), yOf(motS(M_SIT)) + 0.3, LANES.M, M_SIT, 0.5, '90,90,90']);
  if (t > DROP && t < DROP + 0.9) fx.push(['burst', xOf(disS(DROP)), yOf(disS(DROP)) + 0.8, LANES.D, DROP, 40, '#ff4a5a', 0.8]);
  if (t > DROP && t < DROP + 0.9) fx.push(['burst', xOf(obsS(DROP)), yOf(obsS(DROP)) + 0.4, LANES.O, DROP, 40, '#c58cff', 0.8]);
  if (t > O_WIN && t < O_WIN + 1) fx.push(['burst', xOf(NS + 1.4), TOPY2 + 0.2, LANES.O, O_WIN, 60, '#e0c0ff', 1.0]);
}
SHAKE = t => 0.005 + 0.05 * pulse(t, DROP, 0.3) + 0.05 * pulse(t, T_CRACK, 0.2) + 0.03 * pulse(t, O_WIN, 0.25);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); keyL.position.set(fx2 - 6, fy + 10, 8); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix();
  for (const [k, sf] of [['O', obsS], ['D', disS], ['M', motS]]) { const s = Math.min(sf(t), NS); LL[k].position.set(xOf(s), yOf(s) + 1.0, LANES[k]); }
  LL.M.intensity = 8 * Math.max(0.2, battery(t)) * (1 - 0.7 * prog(t, DROP, DROP + 0.6)); LL.O.intensity = 8 + 8 * prog(t, DROP, DROP + 0.4);
  EDGE.M.emissiveIntensity = 1.6 * (1 - 0.75 * prog(t, DROP, DROP + 0.6)); EDGE.O.emissiveIntensity = 1.6 + 1.0 * prog(t, DROP, DROP + 0.4) + 1.5 * pulse(t, O_WIN, 0.6); EDGE.D.emissiveIntensity = 1.6 + 1.2 * pulse(t, DROP, 0.5);
  const sp = prog(t, O_WIN + 0.1, O_WIN + 0.6); const tx = xOf(NS + 1.4); SPOTL.intensity = 200 * sp; SPOTL.position.set(tx, TOPY2 + 11, LANES.O + 0.3); SPOTL.target.position.set(tx, TOPY2, LANES.O); CONEM.position.set(tx, TOPY2 + 6, LANES.O); coneM.opacity = 0.08 * sp; hemi.intensity = lerp(0.45, 0.28, sp); }
function UI(t) { if (CLEAN) return; const cy = TT ? 300 : 230; const a = win(t, 0.15, 2.8, 0.3); if (a > 0) { topShade(); cap('3 STAIRS. 3 MINDSETS.', a, cy, '#fff', 52); cap('WHO GETS TO THE TOP?', a, cy + 66, RED, 54); }
  const b = win(t, T_TOP + 0.3, TEND, 0.3); if (b > 0) { topShade(); cap('DISCIPLINE GETS YOU THERE.', b, cy, '#fff', 46); cap('OBSESSION GETS YOU THERE FIRST.', b, cy + 64, '#c58cff', 46); } }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); worldAnim(t); placeAll(t); setEnv(t); events(t);
  const DBG = qs.get('dbg') === '1'; if (DBG) { OBS.root.updateMatrixWorld(true); OBS.pelvis.getWorldPosition(V3); }
  render3D(DBG ? { cp: [V3.x + 0.3, V3.y + 0.5, V3.z + 3.2], look: [V3.x + 0.3, V3.y, V3.z], fov: 40 } : CAMF(t), SHAKE(t), BLOOMK);
  drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.5); UI(t);
  overlay('#ff2a3d', 0.25 * pulse(t, T_CRACK, 0.1)); frameEnd(t, 0.3 * pulse(t, DROP, 0.12) + 0.25 * pulse(t, T_TOP, 0.25)); overlay('#000', prog(t, 17.4, 18.0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
