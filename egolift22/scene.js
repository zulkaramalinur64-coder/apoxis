// ================= EGO LIFT vs PROGRESS — new minimal style. EGO loads 140, then 180 and breaks his back; PROGRESS adds one small gold plate every day and ends up pressing 200. 22 s =================
renderer.toneMappingExposure = 1.15; const BLOOMK = 0.75; camera.far = 200; camera.updateProjectionMatrix();
const TEND = 22, LX = 0.98, CS = 1.3;            // lane half-spacing, character scale
const E_X = -LX, P_X = LX;
scene.background = new THREE.Color(0x030304); scene.fog = new THREE.FogExp2(0x030304, 0.045);
hero.root.visible = false;
// ---------- stage: dark curtain folds + floor + soft spot pools ----------
const curtT = canvasTex(1024, 512, (g, w, h) => { for (let x = 0; x < w; x++) { const f = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 34 + Math.sin(x / w * 9) * 1.6); const f2 = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 71 + 1.3); const v = 9 + 15 * f ** 1.6 + 4 * f2; g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(x, 0, 1, h); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const curtain = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), std(0xffffff, 0.95, 0, { map: curtT })); curtain.position.set(0, 5.6, -4.2); curtain.receiveShadow = true; scene.add(curtain);
const floorT = TX(512, 512, (g, w, h) => { g.fillStyle = '#16161a'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.12); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } }, [10, 10]);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), std(0xffffff, 0.8, 0.0, { map: floorT })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const poolT = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const POOLS = {}; for (const [k, x, c] of [['E', E_X, 0xffd2a0], ['P', P_X, 0xd8fbff]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9), new THREE.MeshBasicMaterial({ map: poolT, color: c, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.003, 0.1); scene.add(m); POOLS[k] = m; }
// faint light cones from above
const coneT = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,.8)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const CONES = {}; for (const [k, x, c] of [['E', E_X, 0xffd8b0], ['P', P_X, 0xd8fbff]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.15, 7, 32, 1, true), new THREE.MeshBasicMaterial({ color: c, map: coneT, alphaMap: coneT, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); m.position.set(x, 3.5, 0); scene.add(m); CONES[k] = m; }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x9098b8, 0x0a0808, 0.32); scene.add(hemi);
const SPOTS = {}; for (const [k, x, c] of [['E', E_X, 0xffe2c4], ['P', P_X, 0xe6fcff]]) { const s = new THREE.SpotLight(c, 110, 20, 0.42, 0.75, 1.3); s.position.set(x, 6.5, 1.0); s.target.position.set(x, 0, 0); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0004; scene.add(s, s.target); SPOTS[k] = s; }
const fill = new THREE.DirectionalLight(0xc8d4ff, 0.35); fill.position.set(0, 3, 8); scene.add(fill);
const GOLDL = new THREE.PointLight(0xffb43a, 0, 6, 1.6); scene.add(GOLDL);
const EGOL = new THREE.PointLight(0xff7a20, 0, 5, 1.6); scene.add(EGOL);
// ---------- barbells ----------
const steelM = MET(0xc9ccd2, 0.28, 0.9), darkPlM = std(0x15161a, 0.55, 0.2), greyPlM = std(0x8a8d94, 0.5, 0.4);
const goldM = std(0xffb52e, 0.3, 0.6, { emissive: 0xffa21e, emissiveIntensity: 0.6 }); const goldRimM = EM(0xffd36a, 2.2); const egoRimM = EM(0xff6a1e, 1.6);
const cylX = (r, len, mat, seg = 28) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat); m.rotation.z = Math.PI / 2; m.castShadow = true; m.receiveShadow = true; return m; };
const BAR_HALF = 0.82, SLEEVE0 = 0.44;
function makeBar() { const g = new THREE.Group(); scene.add(g); g.add(cylX(0.022, BAR_HALF * 2, steelM, 12));
  for (const s of [-1, 1]) { const sl = cylX(0.024, BAR_HALF - SLEEVE0, steelM, 16); sl.position.x = s * (SLEEVE0 + BAR_HALF) / 2; g.add(sl); const co = cylX(0.04, 0.03, steelM, 16); co.position.x = s * (SLEEVE0 - 0.015); g.add(co); }
  return { g, plates: [], maxR: 0.2 }; }
function addPlate(B, r, th, mat, rim) { const sets = []; for (const s of [-1, 1]) { const p = new THREE.Group(); const d = cylX(r, th, mat, 36); p.add(d); if (rim) { const ri = new THREE.Mesh(new THREE.TorusGeometry(r - 0.006, 0.009, 6, 40), rim); ri.rotation.y = Math.PI / 2; p.add(ri); }
  const hub = cylX(0.05, th + 0.004, steelM, 16); p.add(hub); B.g.add(p); sets.push(p); } B.plates.push({ sets, r, th }); return B.plates.length - 1; }
// layout: plates sorted largest-inside; scale animates for the "pop" of a new plate
function layoutBar(B, vis) { const list = B.plates.map((p, i) => ({ p, i, s: vis(i) })).filter(o => o.s > 0.001).sort((a, b) => b.p.r - a.p.r);
  let off = SLEEVE0 + 0.005; B.maxR = 0.2; for (const p of B.plates) for (const m of p.sets) m.visible = false;
  for (const o of list) { const w = o.p.th * Math.min(1, o.s); for (const [j, s] of [[0, -1], [1, 1]]) { const m = o.p.sets[j]; m.visible = true; m.scale.set(Math.min(1, o.s), o.s, o.s); m.position.x = s * (off + w / 2); } off += w + 0.003; B.maxR = Math.max(B.maxR, o.p.r * Math.min(1, o.s)); } }
const EBAR = makeBar(), PBAR = makeBar();
// EGO: 4 big black bumper plates per side (140) -> +2 more at 5.0 (180)
for (let i = 0; i < 4; i++) addPlate(EBAR, 0.245, 0.062, darkPlM, egoRimM); for (let i = 0; i < 2; i++) addPlate(EBAR, 0.25, 0.07, darkPlM, egoRimM);
// PROGRESS: thin grey training plates (20), then one gold plate per side per day, slowly bigger
addPlate(PBAR, 0.2, 0.022, greyPlM, null); const NG = 9; for (let i = 0; i < NG; i++) addPlate(PBAR, 0.205 + 0.0055 * i + (i >= 7 ? 0.01 : 0), 0.036, goldM, goldRimM);
// ---------- characters ----------
const EGO = makeChar(false), PROG = makeChar(false); ALL = [EGO, PROG];
for (const c of ALL) { c.root.scale.setScalar(CS); c.sz = CS; setBulk(c, 0.12); c.armDepth = false; }
EGO.glowCol = 'rgba(255,140,40,0.55)'; EGO.glowK = 0.35; PROG.glowCol = 'rgba(80,225,235,0.55)'; PROG.glowK = 0.35;
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// poses (front-facing lifter)
const STANDB = { lean: 0.02, head: 0, py: 0, L: [0, 0, 0.16], R: [0, 0, 0.16], aL: [0.05, 0.25, 0.15, 0], aR: [0.05, 0.25, 0.15, 0] };
const HANGB = { lean: 0.05, head: 0.05, py: 0, L: [0.02, -0.04, 0.2], R: [0.02, -0.04, 0.2], aL: [0.1, 0.55, 0, 0], aR: [0.1, 0.55, 0, 0] };
const BOTTOMB = { lean: 0.7, head: -0.45, py: -0.24, L: [1.25, -1.75, 0.42], R: [1.25, -1.75, 0.42], aL: [0.72, 0.55, 0, 0], aR: [0.72, 0.55, 0, 0] };
const KNEEB = { lean: 0.5, head: -0.35, py: -0.12, L: [0.75, -1.0, 0.32], R: [0.75, -1.0, 0.32], aL: [0.5, 0.55, 0, 0], aR: [0.5, 0.55, 0, 0] };
const RACKB = { lean: -0.04, head: -0.05, py: -0.02, L: [0.08, -0.12, 0.22], R: [0.08, -0.12, 0.22], aL: [0.15, 0.95, 0, 2.3], aR: [0.15, 0.95, 0, 2.3] };
const OVERB = { lean: -0.06, head: -0.12, py: 0, L: [0, 0, 0.22], R: [0, 0, 0.22], aL: [0.05, 2.75, 0, 0.08], aR: [0.05, 2.75, 0, 0.08] };
const FLEXE = t => ({ lean: -0.08, head: -0.2, py: 0, L: [0.05, 0, 0.24], R: [0.05, 0, 0.24], aL: [0, 1.5, 0, 1.85 + 0.12 * Math.sin(t * 7)], aR: [0, 1.5, 0, 1.85 + 0.12 * Math.sin(t * 7 + 1)] });
const HURTK = t => ({ lean: 0.55, head: 0.35 + 0.04 * Math.sin(t * 25), py: -0.3, L: [1.5, -2.5, 0.25], R: [-0.05, -1.6, 0.25], aL: [0.9, 0.4, 0.2, 0], aR: [-0.75, 0.35, 1.7, 0] });
const SITH = t => ({ lean: 0.25, head: 0.5, py: -0.33, L: [1.35, -1.25, 0.35], R: [1.45, -1.6, 0.3], aL: [0.75, 0.35, 0.6, 0], aR: [-0.7, 0.35, 1.7, 0] });
const SITLOOK = t => ({ lean: -0.05, head: -0.25, py: -0.33, L: [1.35, -1.25, 0.35], R: [1.45, -1.6, 0.3], aL: [-0.5, 0.35, 0.2, 0], aR: [-0.7, 0.35, 1.7, 0] });
const VICT = t => ({ ...OVERB, head: -0.3, aL: [0.05, 2.5, 0, 0.1], aR: [0.05, 2.5, 0, 0.1] });
const strain = (p, a, t, f = 31) => ({ ...p, lean: p.lean + 0.03 * a * Math.sin(t * f), head: p.head + 0.05 * a * Math.sin(t * f * 0.7), aL: [p.aL[0] + 0.05 * a * Math.sin(t * f * 1.3), p.aL[1] + 0.07 * a * Math.sin(t * f), p.aL[2], p.aL[3]], aR: [p.aR[0] - 0.05 * a * Math.sin(t * f * 1.1 + 1), p.aR[1] + 0.07 * a * Math.sin(t * f + 2), p.aR[2], p.aR[3]] });
const PZ = (p, t) => typeof p === 'function' ? p(t) : p;
function keyed(K, t) { if (t <= K[0][0]) return PZ(K[0][1], t); for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1][0]) { const u = prog(t, K[i][0], K[i + 1][0]); return mixPose(PZ(K[i][1], t), PZ(K[i + 1][1], t), ease(u)); } return PZ(K[K.length - 1][1], t); }
// ---------- EGO timeline ----------
const E_UP = 3.0, E_DROP1 = 3.55, E_LOAD = 5.0, E_CRACK = 7.05, E_TRY = 11.4, E_TRY_CR = 12.05, LOOKT = 18.6;
const EK = [[0, STANDB], [0.45, BOTTOMB], [0.8, t => strain(BOTTOMB, 1, t)], [1.7, t => strain(HANGB, 0.8, t)], [2.05, t => strain(RACKB, 0.6, t)], [2.35, RACKB], [E_UP, t => strain(OVERB, 1.5, t, 18)], [E_DROP1, t => strain(OVERB, 1.2, t, 18)],
  [3.8, FLEXE], [4.9, FLEXE], [5.25, STANDB], [5.7, BOTTOMB], [6.2, t => strain(BOTTOMB, 1.4, t)], [6.95, t => strain(KNEEB, 2.2, t, 38)], [E_CRACK + 0.05, t => strain(KNEEB, 2.5, t, 40)], [7.55, HURTK], [8.6, SITH],
  [E_TRY, SITH], [E_TRY_CR - 0.05, HURTK], [E_TRY_CR + 0.2, HURTK], [12.8, SITH], [LOOKT, SITH], [LOOKT + 0.6, SITLOOK]];
const EGRIP = [[0.45, E_DROP1], [5.7, E_CRACK]];
// ---------- PROGRESS timeline: reps with one more gold plate each time ----------
const REPS = [[0.25, 1.85], [2.4, 1.75], [4.45, 1.65], [6.4, 1.55], [8.25, 1.45], [9.95, 1.35], [11.55, 1.3], [13.1, 1.25]];
const WTS = [20, 30, 40, 60, 80, 100, 120, 140, 200], P_FIN = 14.75, P_LOCK = 18.35;
const PFK = [[P_FIN, STANDB], [P_FIN + 0.55, BOTTOMB], [P_FIN + 1.1, t => strain(BOTTOMB, 0.9, t)], [16.35, t => strain(HANGB, 0.7, t)], [16.9, t => strain(RACKB, 0.6, t)], [17.15, t => strain(RACKB, 0.9, t)], [P_LOCK, t => strain(OVERB, 0.5, t, 15)], [P_LOCK + 0.5, OVERB], [19.3, VICT]];
const repKeys = (s, d) => [[s, STANDB], [s + 0.13 * d, BOTTOMB], [s + 0.36 * d, HANGB], [s + 0.48 * d, RACKB], [s + 0.64 * d, OVERB], [s + 0.75 * d, OVERB], [s + 0.85 * d, RACKB], [s + 0.92 * d, HANGB], [s + d, BOTTOMB], [s + d + 0.28, STANDB]];
const PK = [...REPS.flatMap(([s, d]) => repKeys(s, d)).filter((k, i, a) => !(i > 0 && k[0] <= a[i - 1][0])), ...PFK];
const PGRIP = [...REPS.map(([s, d]) => [s + 0.13 * d, s + d]), [P_FIN + 0.55, 99]];
const stepAt = t => { let n = 0; for (let i = 1; i < REPS.length; i++) if (t >= REPS[i][0]) n = i; if (t >= P_FIN) n = 8; return n; };
const stepT = n => n === 8 ? P_FIN : REPS[n][0];
// gold plates visible: step n -> n gold plates (final step adds 2: 7 -> 9)
const pGoldN = t => { const n = stepAt(t); return n === 8 ? NG : n; };
const YAW = 0.38, GRIPW = 0.37;
const fwdOf = c => c === EGO ? [Math.sin(YAW), 0, Math.cos(YAW)] : [-Math.sin(YAW), 0, Math.cos(YAW)];
function placeChar(c, t) {
  if (c === EGO) { let pose = breathe(keyed(EK, t), t); const lk = ease(prog(t, LOOKT, LOOKT + 0.6)); const f = nrm3([lerp(Math.sin(YAW), 0.95, lk), 0, Math.cos(YAW)]); show(c); applyPose(c, pose); orient(c, f); c.root.position.set(E_X, 0, 0); c.root.updateMatrixWorld(true); }
  else { let pose = breathe(keyed(PK, t), t, 0.6); show(c); applyPose(c, pose); orient(c, fwdOf(c)); c.root.position.set(P_X, 0, 0); c.root.updateMatrixWorld(true); } }
const _hl = new THREE.Vector3(), _hr = new THREE.Vector3(), _xA = new THREE.Vector3(1, 0, 0), _dv = new THREE.Vector3();
function handsMid(c) { c.arms.L.hand.getWorldPosition(_hl); c.arms.R.hand.getWorldPosition(_hr); return { m: _hl.clone().add(_hr).multiplyScalar(0.5), d: _hr.clone().sub(_hl).normalize() }; }
// lateral axis of a lifter (local +z of the rig = left hand side)
const latOf = c => { const f = fwdOf(c); return new THREE.Vector3(...f).cross(new THREE.Vector3(0, 1, 0)).normalize(); };
// 2-bone damped-least-squares IK: put the hand exactly on a grip point
const _ht = new THREE.Vector3();
function armIK(c, s, target) { const A = c.arms[s]; const a2 = A.el.rotation.z; let q = [A.sho.rotation.z, -A.sho.rotation.x * A.s, Math.max(0.05, -A.el.rotation.x * A.s)];
  const at = v => { A.sho.rotation.set(-v[1] * A.s, 0, v[0], 'XYZ'); A.el.rotation.set(-v[2] * A.s, 0, a2, 'XYZ'); A.sho.updateMatrixWorld(true); return A.hand.getWorldPosition(new THREE.Vector3()); };
  for (let it = 0; it < 14; it++) { const h = at(q); const e = target.clone().sub(h); if (e.length() < 0.002) break; const J = [];
    for (let k = 0; k < 3; k++) { const v = q.slice(); v[k] += 1e-3; J.push(at(v).sub(h).multiplyScalar(1000)); }
    const M = new THREE.Matrix3().set(J[0].x, J[1].x, J[2].x, J[0].y, J[1].y, J[2].y, J[0].z, J[1].z, J[2].z); const MT = M.clone().transpose(); const JJ = M.clone().multiply(MT); const lam = 0.004; JJ.elements[0] += lam; JJ.elements[4] += lam; JJ.elements[8] += lam;
    const x = e.clone().applyMatrix3(JJ.invert()); const d = x.applyMatrix3(MT); q = [clamp(q[0] + d.x, -0.6, 1.9), clamp(q[1] + d.y, -0.1, 3.05), clamp(q[2] + d.z, 0.02, 2.7)]; }
  at(q); }
// bar is a rigid horizontal object; when gripped the hands are solved onto it, so plates never jump or swap sides
function barPose(c, B, grips, t) { const lat = latOf(c), f = new THREE.Vector3(...fwdOf(c)); const rest = c.root.position.clone().addScaledVector(f, 0.16); rest.y = B.maxR; let g = null, last = null; for (const w of grips) { if (t >= w[0] && t < w[1]) g = w; if (t >= w[1]) last = w; }
  const centerFrom = h => { const r = c.root.position; const v = h.m.clone().sub(r); const fd = Math.max(0.12, v.dot(f)); return r.clone().addScaledVector(f, fd).setY(Math.max(B.maxR, h.m.y)); };
  if (g) { const into = ease(prog(t, g[0], g[0] + 0.15)); const p = rest.clone().lerp(centerFrom(handsMid(c)), into); p.addScaledVector(f, -0.16 * clamp((p.y - 1.35) / 0.3));
    armIK(c, 'L', p.clone().addScaledVector(lat, GRIPW)); armIK(c, 'R', p.clone().addScaledVector(lat, -GRIPW)); c.root.updateMatrixWorld(true); return { p, d: lat, land: -1 }; }
  if (last) { placeChar(c, last[1]); const p0 = centerFrom(handsMid(c)); placeChar(c, t); const h0 = p0.y - rest.y; const fallT = Math.sqrt(Math.max(0.01, 2 * h0 / 14)); const u = prog(t, last[1], last[1] + fallT);
    const land = last[1] + fallT; const dt = t - land; const bounce = dt > 0 ? 0.06 * Math.abs(Math.sin(dt * 14)) * Math.exp(-dt * 5) : 0;
    const p = p0.clone().lerp(rest, u * u); p.y += bounce; return { p, d: lat, land, h0 }; }
  return { p: rest, d: lat, land: -1 }; }
let EB = null, PB = null;
function placeAll(t) {
  layoutBar(EBAR, i => i < 4 ? 1 : easeOut(prog(t, E_LOAD + (i - 4) * 0.12, E_LOAD + 0.25 + (i - 4) * 0.12)) * (1 + 0.25 * Math.sin(Math.PI * prog(t, E_LOAD + (i - 4) * 0.12, E_LOAD + 0.3 + (i - 4) * 0.12))));
  const gn = pGoldN(t); layoutBar(PBAR, i => { if (i === 0) return 1; const j = i - 1; if (j >= gn) return 0; const tAdd = j < 7 ? stepT(j + 1) : P_FIN + 0.12 * (j - 7); const u = prog(t, tAdd, tAdd + 0.22); return easeOut(u) * (1 + 0.35 * Math.sin(Math.PI * u)); });
  placeChar(EGO, t); placeChar(PROG, t);
  EB = barPose(EGO, EBAR, EGRIP, t); PB = barPose(PROG, PBAR, PGRIP, t);
  for (const [B, s] of [[EBAR, EB], [PBAR, PB]]) { B.g.position.copy(s.p); B.g.quaternion.setFromUnitVectors(_xA, s.d); }
  EGO.grey = 0.85 * prog(t, E_CRACK + 0.2, E_CRACK + 1.2); EGO.glowK = 0.35 + 0.3 * win(t, E_UP - 0.1, 4.9, 0.3);
  PROG.glowK = 0.35 + 0.05 * gn + 0.6 * prog(t, P_LOCK, P_LOCK + 0.4); PROG.glowCol = t > P_LOCK ? 'rgba(255,200,90,0.7)' : 'rgba(80,225,235,0.55)'; }
// ---------- accessories: teal headband for PROGRESS, shades for EGO, bar shaft drawn over the hands ----------
const KX3 = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { const t = T_;
  const H0 = P.head;
  if (c === PROG) { octx.save(); octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, 0, 7); octx.clip(); octx.fillStyle = '#3fd8de'; octx.fillRect(H0.x - r * 1.5, H0.y - r * 0.62, r * 3, r * 0.34); octx.strokeStyle = DARK; octx.lineWidth = ol * 0.7; octx.strokeRect(H0.x - r * 1.5, H0.y - r * 0.62, r * 3, r * 0.34); octx.restore();
    octx.save(); octx.fillStyle = '#3fd8de'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.6; const ph = Math.sin(t * 6); for (const s of [1]) { octx.beginPath(); octx.moveTo(H0.x + r * 0.85, H0.y - r * 0.5); octx.quadraticCurveTo(H0.x + r * 1.35, H0.y - r * (0.5 + 0.15 * ph), H0.x + r * 1.7, H0.y - r * (0.15 + 0.2 * ph)); octx.lineTo(H0.x + r * 1.5, H0.y - r * (0.0 + 0.2 * ph)); octx.quadraticCurveTo(H0.x + r * 1.2, H0.y - r * 0.3, H0.x + r * 0.85, H0.y - r * 0.3); octx.closePath(); octx.fill(); octx.stroke(); } octx.restore(); }
  if (c === EGO) { const g = c.grey > 0.5; octx.save(); octx.fillStyle = g ? '#2a2a2e' : '#0b0b0e'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.6; const ey = H0.y - r * 0.08; octx.beginPath(); octx.roundRect(H0.x - r * 0.78, ey - r * 0.18, r * 0.68, r * 0.36, r * 0.14); octx.roundRect(H0.x + r * 0.1, ey - r * 0.18, r * 0.68, r * 0.36, r * 0.14); octx.fill(); octx.fillRect(H0.x - r * 0.15, ey - r * 0.1, r * 0.3, r * 0.08);
    if (!g) { octx.fillStyle = 'rgba(255,170,80,.75)'; octx.fillRect(H0.x - r * 0.6, ey - r * 0.1, r * 0.18, r * 0.07); octx.fillRect(H0.x + r * 0.28, ey - r * 0.1, r * 0.18, r * 0.07); } octx.restore();
    // pain flash at the lower back
    for (const [tc, amp] of [[E_CRACK, 1], [E_TRY_CR, 0.7]]) { const d = t - tc; if (d < 0 || d > 3.5) continue; const pop = Math.exp(-d * 3); const bx = lerp(P.pel.x, P.neck.x, 0.25), by = lerp(P.pel.y, P.neck.y, 0.25);
      octx.save(); octx.globalCompositeOperation = 'lighter'; const R0 = r * (1.4 + 2.4 * pop); const gr = octx.createRadialGradient(bx, by, 0, bx, by, R0); gr.addColorStop(0, `rgba(255,42,61,${amp * (0.25 + 0.6 * pop + 0.15 * Math.sin(t * 9) ** 2)})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(bx - R0, by - R0, R0 * 2, R0 * 2); octx.restore();
      if (d < 1.2) { octx.save(); octx.globalAlpha = 1 - prog(d, 0.8, 1.2); octx.lineJoin = 'miter'; for (const [w, col] of [[ol * 1.6, DARK], [ol * 0.7, '#ff3a4a']]) { octx.strokeStyle = col; octx.lineWidth = w; octx.beginPath(); for (let i = 0; i < 6; i++) { const px = bx - r * 0.9 + i * r * 0.36 * (1 + pop * 0.5), py = by + (i % 2 ? -1 : 1) * r * 0.28 * (1 + pop); i ? octx.lineTo(px, py) : octx.moveTo(px, py); } octx.stroke(); } octx.restore(); } } }
  // bar shaft between the hands, in front of the body when gripped
  const grips = c === EGO ? EGRIP : PGRIP; if (grips.some(w => t >= w[0] + 0.06 && t < w[1])) { const a = P.hL, b = P.hR; const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1; const ex = dx / L * 0.06 * k, ey = dy / L * 0.06 * k;
    octx.save(); octx.lineCap = 'round'; const hi = (a.y + b.y) / 2 < P.neck.y; if (hi) { octx.beginPath(); octx.rect(0, 0, W, H); octx.arc(P.head.x, P.head.y, r + ol, 0, Math.PI * 2, true); octx.clip('evenodd'); } { octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.beginPath(); octx.moveTo(a.x - ex, a.y - ey); octx.lineTo(b.x + ex, b.y + ey); octx.stroke(); octx.strokeStyle = '#cfd3da'; octx.lineWidth = 0.022 * k; octx.stroke(); }
    for (const h of [a, b]) { octx.fillStyle = DARK; octx.beginPath(); octx.arc(h.x, h.y, 0.055 * k, 0, 7); octx.fill(); octx.fillStyle = c.grey > 0.5 ? '#8a8d94' : '#f6f7fa'; octx.beginPath(); octx.arc(h.x, h.y, 0.04 * k, 0, 7); octx.fill(); } octx.restore(); }
  KX3(c, P, r, k, ol); };
// ---------- fx ----------
function events(t) {
  for (const [c, B, s, x] of [[EGO, EBAR, EB, E_X], [PROG, PBAR, PB, P_X]]) if (s.land > 0 && t > s.land && t < s.land + 1.6) fx.push(['dust', x, 0.02, 0.13, s.land, c === EGO ? 0.75 : 0.35, '120,115,110']);
  if (t > E_CRACK && t < E_CRACK + 0.9) fx.push(['burst', E_X, 0.75, 0.1, E_CRACK, 26, '#ff4a5a', 0.45]);
  if (t > E_UP && t < E_UP + 0.9) fx.push(['burst', E_X, 2.0, 0.1, E_UP, 22, '#ffa040', 0.35]);
  // gold plate pops + soft glow around the gold plates
  for (let n = 1; n < 9; n++) { const ta = stepT(n); if (t > ta && t < ta + 0.9) { PROG.root.updateMatrixWorld(true); fx.push(['burst', PB.p.x - 0.55, PB.p.y, PB.p.z, ta, 10 + 2 * n, '#ffd070', 0.18]); fx.push(['burst', PB.p.x + 0.55, PB.p.y, PB.p.z, ta, 10 + 2 * n, '#ffd070', 0.18]); } }
  const gn = pGoldN(t); if (gn > 0) for (const s of [-1, 1]) { const v = new THREE.Vector3(s * 0.6, 0, 0).applyQuaternion(PBAR.g.quaternion).add(PB.p); fx.push(['glow', v.x, v.y, v.z, 0.25 + 0.03 * gn, 'rgba(255,190,70,0.4)', 0.2 + 0.03 * gn + 0.3 * prog(t, P_LOCK, P_LOCK + 0.3)]); }
  if (t > P_LOCK && t < P_LOCK + 0.9) { fx.push(['burst', PB.p.x - 0.65, PB.p.y, PB.p.z, P_LOCK, 50, '#ffd070', 0.9]); fx.push(['burst', PB.p.x + 0.65, PB.p.y, PB.p.z, P_LOCK, 50, '#ffd070', 0.9]); }
  if (t > P_LOCK) fx2.push(['motes', '#ffd27a', '#ffe9b0', 46, -60]);
}
// gold rays behind PROGRESS at lockout
function rays(t) { const a = prog(t, P_LOCK, P_LOCK + 0.5); if (a <= 0) return; const q = scrW(P_X, 1.6, -0.3); const k = kAt(q); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.translate(q.x, q.y);
  const R0 = 3.6 * k; const gr = octx.createRadialGradient(0, 0, 0, 0, 0, R0); gr.addColorStop(0, `rgba(255,190,70,${0.28 * a})`); gr.addColorStop(1, 'rgba(255,150,40,0)'); octx.fillStyle = gr; octx.fillRect(-R0, -R0, R0 * 2, R0 * 2);
  octx.rotate(t * 0.12); for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2; octx.fillStyle = `rgba(255,200,90,${0.06 * a})`; octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(Math.cos(an - 0.07) * R0 * 1.4, Math.sin(an - 0.07) * R0 * 1.4); octx.lineTo(Math.cos(an + 0.07) * R0 * 1.4, Math.sin(an + 0.07) * R0 * 1.4); octx.closePath(); octx.fill(); } octx.restore(); }
// ---------- labels: concept word + counter ----------
function egoVal(t) { if (t < E_LOAD) return 140; if (t < E_CRACK + 0.25) return Math.round(lerp(140, 180, easeOut(prog(t, E_LOAD, E_LOAD + 0.4))) / 10) * 10; return Math.round(lerp(180, 0, ease(prog(t, E_CRACK + 0.25, E_CRACK + 1.25))) / 5) * 5; }
function progVal(t) { const n = stepAt(t); const ta = stepT(n); const prev = n ? WTS[n - 1] : WTS[0]; return Math.round(lerp(prev, WTS[n], easeOut(prog(t, ta, ta + 0.35))) / 5) * 5; }
function label(x, word, val, col, sub, t, pop) { const q = scrW(x, 3.25, 0); const y = q.y; const s = 1 + 0.12 * pop;
  octx.save(); octx.translate(q.x, y); octx.scale(s, s); octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.font = `900 62px ${FONT}`; octx.letterSpacing = '6px'; octx.shadowColor = col; octx.shadowBlur = 22; octx.fillStyle = col; octx.fillText(word, 0, 0);
  octx.shadowBlur = 10; octx.font = `800 34px ${FONT}`; octx.letterSpacing = '4px'; octx.fillStyle = sub; octx.fillText(`—  ${val} KG  —`, 0, 62); octx.restore(); }
function UI(t) { if (CLEAN) return; const a = prog(t, 0.05, 0.5); octx.save(); octx.globalAlpha = a;
  const eg = prog(t, E_CRACK + 0.2, E_CRACK + 1.2); const ec = mixHex('#ff9a2e', '#7a7d84', eg); label(E_X - 0.08, 'EGO', egoVal(t), ec, mixHex('#ffc070', '#7a7d84', eg), t, pulse(t, E_LOAD, 0.2) + pulse(t, E_UP, 0.2));
  const pg = prog(t, P_LOCK, P_LOCK + 0.4); const n = stepAt(t); label(P_X + 0.08, 'PROGRESS', progVal(t), mixHex('#4fe3ea', '#ffd36a', pg), mixHex('#bff6f8', '#ffe29a', pg), t, pulse(t, stepT(n), 0.18) * (n ? 1 : 0) + 1.2 * pulse(t, P_LOCK, 0.3)); octx.restore(); }
// ---------- camera: static, slowly pulls out ----------
function CAMF(t) { const u = ease(prog(t, 0, 19)); const d = lerp(9.0, 10.3, u); const ly = lerp(1.5, 1.65, u); const fin = ease(prog(t, P_LOCK - 0.3, P_LOCK + 1.5));
  return { cp: [lerp(0, 0.2, fin), ly + 0.35, d - 0.6 * fin], look: [lerp(0, 0.25, fin), ly, 0], fov: 50 }; }
SHAKE = t => 0.004 + 0.05 * pulse(t, EB && EB.land > 0 ? EB.land : 99, 0.15) + 0.06 * pulse(t, E_CRACK, 0.2) + 0.05 * pulse(t, P_LOCK, 0.3);
let ELAND = [];
function setEnv(t) { const gn = pGoldN(t); const lk = prog(t, P_LOCK, P_LOCK + 0.4);
  GOLDL.position.set(PB.p.x, PB.p.y + 0.2, PB.p.z + 0.6); GOLDL.intensity = gn ? 0.8 + 0.25 * gn + 5 * lk : 0; goldM.emissiveIntensity = 0.45 + 0.04 * gn + 0.6 * lk + 0.8 * pulse(t, stepT(stepAt(t)), 0.2) * (stepAt(t) ? 1 : 0); goldRimM.emissiveIntensity = 1.4 + 1.2 * lk;
  EGOL.position.set(EB.p.x, EB.p.y + 0.3, 0.7); EGOL.intensity = 1.5 * (1 - prog(t, E_CRACK, E_CRACK + 1.0)) + 6 * pulse(t, E_LOAD, 0.3); egoRimM.emissiveIntensity = 1.6 * (1 - 0.8 * prog(t, E_CRACK, E_CRACK + 1.2)) + 1.5 * pulse(t, E_LOAD, 0.3);
  const ed = prog(t, E_CRACK + 0.2, E_CRACK + 1.4); SPOTS.E.intensity = lerp(110, 45, ed); POOLS.E.material.opacity = lerp(0.35, 0.16, ed); CONES.E.material.opacity = lerp(0.05, 0.02, ed);
  SPOTS.P.intensity = 110 + 50 * lk; SPOTS.P.color.set(lk > 0 ? mixHex('#e6fcff', '#ffe0a0', lk) : '#e6fcff'); POOLS.P.material.opacity = 0.35 + 0.25 * lk; CONES.P.material.opacity = 0.05 + 0.05 * lk; POOLS.P.material.color.set(mixHex('#d8fbff', '#ffd890', lk)); }
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  rays(t); drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.55); UI(t);
  overlay('#ff2a3d', 0.18 * pulse(t, E_CRACK, 0.12)); frameEnd(t, 0.12 * pulse(t, P_LOCK, 0.2)); overlay('#000', Math.max(prog(t, 21.2, 22.0), t < 0.25 ? 1 - t / 0.25 : 0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
