// ================= THE ROPE — laughed at on day 1, rings the bell on day 365, 60 s =================
const D1 = 12, D2 = 44, CARD = 56, LOW = 36;
const TOPH = 5.4;   // feet height when the hands reach the top of the rope
// ---------- poses ----------
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
const TOPP = { lean: 0, head: 0.05, L: [0.5, -1.0, 0.06], R: [0.38, -1.15, 0.06], aL: [0, 1.15, 0, 2.05], aR: [0, 1.15, 0, 2.05] };
const POINT = { lean: -0.1, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.45, 0.3, 1.55, 0], aR: [1.45, 0.12, 0.05, 0] };
const BELLY = { lean: 0.28, head: 0.25, L: [0.12, -0.2, 0.08], R: [0.12, -0.2, 0.08], aL: [0.5, 0.3, 1.55, 0], aR: [0.5, 0.3, 1.55, 0] };
const LAUGHB = { lean: -0.2, head: -0.35, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.5, 1.4, 0], aR: [0.3, 0.5, 1.4, 0] };
const CROSS = { lean: -0.03, head: 0, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.95, 0.42, 1.95, 0], aR: [0.95, 0.42, 1.95, 0] };
const STARE = { lean: 0, head: 0.04, L: [0, 0, 0.07], R: [0, 0, 0.07], aL: [0.04, 0.12, 0.12, 0], aR: [0.04, 0.12, 0.12, 0] };
const SHAME = { lean: 0.12, head: 0.45, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.05, 0.1, 0], aR: [0.05, 0.05, 0.1, 0] };
const CLA = { lean: 0.04, head: -0.25, L: [1.1, -1.7, 0.05], R: [0.45, -0.75, 0.05], aL: [0.12, 3.2, 0.25, 0], aR: [0.35, 2.75, 1.25, 0] };
const CLB = { lean: 0.04, head: -0.25, L: [0.45, -0.75, 0.05], R: [1.1, -1.7, 0.05], aL: [0.35, 2.75, 1.25, 0], aR: [0.12, 3.2, 0.25, 0] };
const LOOKUP = { ...STAND, head: -0.55, lean: -0.08 };
const SITMAT = { ...SIT, lean: -0.2, head: 0.35, L: [1.4, -0.3, 0.2], R: [1.3, -0.5, 0.25], aL: [-0.5, 0.3, 0.3, 0], aR: [-0.5, 0.3, 0.3, 0] };
const RING = { lean: 0.04, head: -0.4, L: [1.1, -1.7, 0.05], R: [0.45, -0.75, 0.05], aL: [0.12, 3.2, 0.25, 0], aR: [0.2, 2.1, 0.2, 0] };
const SHOTS = [
  { t0: D1, t1: 14.7, day: 2, h0: 0.2, h1: 1.3, modes: ['laugh', 'point', 'laugh', 'belly', 'point'], bub: ['AGAIN?', null, 'LOL', null, null], cam: 'wide' },
  { t0: 14.7, t1: 17.4, day: 14, h0: 0.6, h1: 1.9, modes: ['laugh', 'stare', null, 'point', 'cross'], bub: [null, null, null, 'STILL?', null], cam: 'side' },
  { t0: 17.4, t1: 20.1, day: 40, h0: 1.2, h1: 2.5, modes: [null, 'cross', null, 'stare', 'cross'], bub: [], cam: 'below' },
  { t0: 20.1, t1: 22.8, day: 80, h0: 1.8, h1: 3.1, modes: ['stare', null, 'stare', null, 'cross'], bub: [], cam: 'wide' },
  { t0: 22.8, t1: 25.5, day: 130, h0: 2.4, h1: 3.6, modes: ['stare', null, null, 'stare', null], bub: [], cam: 'above' },
  { t0: 25.5, t1: 28.2, day: 180, h0: 2.9, h1: 4.1, modes: ['walk', null, null, null, null], bub: [], cam: 'wide' },
  { t0: 28.2, t1: 30.9, day: 230, h0: 3.3, h1: 4.5, modes: [null, null, null, null, null], bub: [], cam: 'side' },
  { t0: 30.9, t1: 33.6, day: 280, h0: 3.7, h1: 4.8, modes: [null, null, null, null, null], bub: [], cam: 'below' },
  { t0: 33.6, t1: LOW, day: 320, h0: 4.0, h1: 5.0, modes: [null, null, null, null, null], bub: [], cam: 'above' },
];
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1);
function dayAt(t) { if (t < D1) return 1; if (t < LOW) return shotAt(t).day; if (t < D2) return 364; return 365; }
const showH = h => h / TOPH * 6.0;

// ---------- school gym hall ----------
const sbox = (w, h, d, m, x = 0, y = 0, z = 0) => box(w, h, d, m, x, y, z, scene);
const plankTex = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { const v = 150 + rnd(i) * 40; g.fillStyle = `rgb(${v},${v * 0.72},${v * 0.45})`; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32, w, 2);
  for (let k = 0; k < 3; k++) g.fillRect(rnd(i * 7 + k) * w, i * 32, 2, 32); } for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(60,30,10,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 6, 1); } });
plankTex.wrapS = plankTex.wrapT = THREE.RepeatWrapping; plankTex.repeat.set(6, 6);
const hemi = new THREE.HemisphereLight(0xdfe6ff, 0x3a2a1c, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0dc, 1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.position.set(-4, 10, 6); scene.add(key, key.target);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 10, bottom: -4 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), std(0xffffff, 0.45, 0, { map: plankTex })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const lineM = std(0xd8d8d8, 0.6); sbox(12, 0.005, 0.05, lineM, 0, 0.004, 1.6); sbox(0.05, 0.005, 6, lineM, 3.2, 0.004, -0.5);
const wallM = std(0x4e5668, 0.9), wallLow = std(0x3a404e, 0.9);
sbox(16, 9, 0.2, wallM, 0, 4.5, -3.6); sbox(16, 1.6, 0.22, wallLow, 0, 0.8, -3.55); sbox(0.2, 9, 16, wallM, -6.5, 4.5, 0); sbox(0.2, 9, 16, wallM, 6.5, 4.5, 0);
const ceil = sbox(16, 0.2, 16, std(0x23262e, 0.9), 0, 8.6, 0);
const winM = std(0x283448, 0.5, 0, { emissive: 0xcfe2ff, emissiveIntensity: 1.2 }); const WINS = [];
for (let i = 0; i < 5; i++) { const w = sbox(1.6, 1.4, 0.05, winM, -4.6 + i * 2.3, 6.4, -3.48); WINS.push(w); for (const dx of [-0.4, 0.4]) sbox(0.06, 1.4, 0.07, std(0x15171c, 0.6), -4.6 + i * 2.3 + dx, 6.4, -3.46); sbox(1.6, 0.06, 0.07, std(0x15171c, 0.6), -4.6 + i * 2.3, 6.4, -3.46); }
// wall bars
const woodM = std(0xb08050, 0.6); for (let k = 0; k < 4; k++) { const x = -4.4 + k * 0.9; sbox(0.06, 3.4, 0.06, woodM, x - 0.38, 1.7, -3.35); sbox(0.06, 3.4, 0.06, woodM, x + 0.38, 1.7, -3.35); for (let j = 0; j < 12; j++) sbox(0.76, 0.035, 0.035, woodM, x, 0.2 + j * 0.27, -3.35); }
// basketball hoop
sbox(1.8, 1.05, 0.05, std(0xffffff, 0.4, 0, { transparent: true, opacity: 0.6 }), 4.2, 4.0, -3.3); sbox(0.6, 0.45, 0.06, std(0xff6a30, 0.6, 0, { emissive: 0x401000 }), 4.2, 3.75, -3.27);
const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), std(0xff5a20, 0.4, 0.3)); hoop.rotation.x = Math.PI / 2; hoop.position.set(4.2, 3.05, -3.0); scene.add(hoop);
// beam, rope, bell
const BEAM_Y = 7.8; sbox(14, 0.3, 0.3, std(0x2a2c33, 0.5, 0.5), 0, BEAM_Y + 0.15, 0);
const ropeTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#b8955a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,45,20,.7)'; g.lineWidth = 5; for (let y = -64; y < h + 64; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 40); g.stroke(); } });
ropeTex.wrapS = ropeTex.wrapT = THREE.RepeatWrapping; ropeTex.repeat.set(1, 14);
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, BEAM_Y - 0.3, 10), std(0xffffff, 0.85, 0, { map: ropeTex })); rope.position.set(0, 0.3 + (BEAM_Y - 0.3) / 2, 0); rope.castShadow = true; scene.add(rope);
const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), std(0xa07a40, 0.9)); knot.position.set(0, 0.32, 0); scene.add(knot);
const bellG = new THREE.Group(); bellG.position.set(0.55, BEAM_Y, 0); scene.add(bellG);
const goldM = std(0xffc040, 0.25, 0.9, { emissive: 0x302000 });
{ const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), std(0x333333, 0.5, 0.6)); arm.position.y = -0.17; bellG.add(arm);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.2, 0.28, 16, 1, true), goldM); b.material.side = THREE.DoubleSide; b.position.y = -0.47; bellG.add(b);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), goldM); cap.position.y = -0.33; bellG.add(cap); }
const mat = sbox(2.4, 0.12, 2.0, std(0x2f5fb0, 0.7), 0, 0.06, 0.1);
// lamps
const LAMP = [], lampL = [];
for (const [x, z] of [[-3, -0.5], [0, 1.8], [3, -0.5], [0, -2.2]]) { const m = sbox(1.2, 0.08, 0.3, std(0xffffff, 0.4, 0, { emissive: 0xfff2d8, emissiveIntensity: 2 }), x, 8.2, z); LAMP.push(m); const l = new THREE.PointLight(0xfff0d8, 8, 14, 1.4); l.position.set(x, 7.8, z); scene.add(l); lampL.push(l); }
const spot = new THREE.SpotLight(0xffd8b0, 0, 14, 0.32, 0.6, 1.1); spot.position.set(0.3, 8.3, 1.2); spot.target.position.set(0, 3.5, 0); spot.castShadow = true; scene.add(spot, spot.target);
const rim = new THREE.PointLight(0xff2a3d, 6, 5, 1.6); scene.add(rim);

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.6)'; hero.glowK = 0.45;
const LPOS = [[-1.7, 0.2], [-1.15, 0.85], [-2.1, -0.7], [1.2, 0.85], [1.75, 0.2]];
const LFIN = [[-1.3, 0.9], [-0.7, 1.4], [-1.7, 0.0], [0.8, 1.4], [1.4, 0.9]];
const laughers = LPOS.map(() => { const c = makeChar(false); c.grey = 1; return c; });
const handsMid = (ch, out) => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return out.addVectors(a, b).multiplyScalar(0.5); };
const _hm = new THREE.Vector3();
let heroH = 0;
function onRope(h, ph, shake = 0, t = 0, pose) {
  const c = 0.5 - 0.5 * Math.cos(ph * Math.PI); let p = pose || mixPose(CLA, CLB, c);
  if (shake) { p = { ...p, head: p.head + Math.sin(t * 43) * 0.05 * shake, lean: p.lean + Math.sin(t * 29) * 0.03 * shake, L: [p.L[0] + Math.sin(t * 31) * 0.08 * shake, p.L[1], p.L[2]], R: [p.R[0] + Math.sin(t * 37) * 0.08 * shake, p.R[1], p.R[2]] }; }
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, 0, 0); handsMid(hero, _hm); hero.root.position.set(-_hm.x, h, -_hm.z + 0.02); heroH = h; }
function standHero(pose, z = 0.45) { applyPose(hero, pose); orient(hero, [0, 0, 1]); hero.root.position.set(0, 0.12, z); heroH = 0; }
// climbing height: smooth push per arm cycle
const climbH = (t, t0, t1, h0, h1) => { const u = prog(t, t0, t1); const steps = Math.max(1, Math.round((h1 - h0) / 0.32)); const f = u * steps, k = Math.floor(f), r = f - k; return lerp(h0, h1, (Math.min(k, steps) + (k < steps ? ease(clamp(r / 0.6)) : 0)) / steps); };
let maxH = 0;
function heroAt(t) {
  hero.root.visible = true; const day = dayAt(t); setBulk(hero, 0.12 + 0.7 * Math.pow((day - 1) / 364, 0.7));
  if (t < D1) {
    if (t < 1.3) { standHero(breathe(LOOKUP, t)); maxH = 0; return; }
    if (t < 3.4) { const h = 0.15 + 0.25 * Math.sin(prog(t, 1.4, 3.3) * Math.PI); onRope(Math.max(0.12, h), (t - 1.3) * 2.2, 1.4, t); maxH = 0.4; return; }
    if (t < 6.0) { const f = prog(t, 3.4, 3.7); standHero(f < 1 ? mixPose(CLA, SITMAT, f) : breathe(SITMAT, t), 0.35); hero.root.position.y = 0.12 - 0.0 * f; return; }
    if (t < 9.6) { const h = t < 8.6 ? climbH(t, 6.2, 8.6, 0.12, 0.9) : lerp(0.9, 0.3, ease(prog(t, 8.6, 9.2))); onRope(h, (t - 6.2) * 2.4, 1.1, t); maxH = Math.max(0.4, t > 8.6 ? 0.9 : h); return; }
    const h = climbH(t, 9.7, 11.4, 0.3, 1.0); onRope(t < 11.4 ? h : 1.0 - 0.02 * Math.sin(t * 9), t < 11.4 ? (t - 9.7) * 2.4 : 2.0, 1.6, t); maxH = Math.max(0.9, h); return; }
  if (t < LOW) { const S = shotAt(t); const h = climbH(t, S.t0, S.t1 - 0.2, S.h0, S.h1); onRope(h, (t - S.t0) * 2.6, 0.15, t); maxH = h; return; }
  if (t < D2) { const h = t < 42.6 ? climbH(t, LOW, 42.6, 4.4, 5.15) : 5.15 - 0.05 * Math.sin(t * 9); onRope(h, t < 42.6 ? (t - LOW) * 1.6 : 1.0, 0.8 + 0.8 * prog(t, LOW, 43.5), t); maxH = h; return; }
  if (t < 44.9) { const h = climbH(t, D2, 44.75, 5.15, TOPH); onRope(h, (t - D2) * 3.2, 0, t); maxH = h; return; }
  const r = ease(prog(t, 44.9, 45.1)) * (1 - ease(prog(t, 45.5, 45.8))); const v = ease(prog(t, 46.0, 46.6));
  const top = { ...CLA, aR: [0.1, 2.9, 0.1, 0], head: -0.35 }; let p = mixPose(mixPose(CLA, RING, r), top, v); onRope(TOPH, 0, 0, t, breathe(p, t)); maxH = TOPH;
}
const bubbles = [];
function laugherAt(i, t) {
  const ch = laughers[i]; ch.tag = null; bubbles[i] = null;
  if (t >= 46.2 && t < CARD) { const [x, z] = LFIN[i]; ch.root.visible = true; const w = prog(t, 46.2 + i * 0.15, 47.6 + i * 0.15); const sx = x < 0 ? -4.2 : 4.2;
    if (w < 1) { applyPose(ch, gaitPose(t * 1.6 + i, false)); standAt(ch, [lerp(sx, x, w), 0, lerp(2.6, z, w)], [x - sx, 0, z - 2.6]); return; }
    applyPose(ch, breathe({ ...STARE, head: -0.6, lean: -0.1 }, t + i, 0.4)); standAt(ch, [x, 0, z], [-x * 0.8, 0, -z * 0.5 + 0.3]);
    const B = ['...', 'BRO?!', '...', 'NO WAY', '...']; if (t > 48.2 + i * 0.25) bubbles[i] = { s: B[i], t0: 48.2 + i * 0.25 }; return; }
  const S = t < D1 ? { t0: 0, modes: t < 6 ? ['point', 'laugh', 'belly', 'point', 'laugh'] : ['belly', 'laugh', 'point', 'laugh', 'belly'], bub: t < 6 ? ['HAHA', 'WEAK', 'LOL', 'GIVE UP', null] : [null, 'TOO HEAVY', null, 'FALL!', null] } : t < LOW ? shotAt(t) : null;
  const mode = S ? S.modes[i] : null;
  if (!mode) { ch.root.visible = false; return; }
  ch.root.visible = true; let [x, z] = LPOS[i]; const lt = t * 1 + i * 0.37;
  const bob = Math.abs(Math.sin(lt * 9)); let p;
  if (mode === 'point') p = { ...POINT, lean: POINT.lean - 0.05 * bob, head: POINT.head - 0.08 * bob, py: -0.02 * bob };
  else if (mode === 'laugh') p = { ...LAUGHB, lean: LAUGHB.lean - 0.07 * bob, py: -0.02 * bob };
  else if (mode === 'belly') p = { ...BELLY, lean: BELLY.lean + 0.08 * bob, py: -0.03 * bob };
  else if (mode === 'cross') p = breathe(CROSS, lt, 0.5);
  else if (mode === 'stare') p = breathe({ ...STARE, head: -0.3 }, lt, 0.5);
  else if (mode === 'walk') { const w = prog(t, S.t0 + 0.4, S.t1 - 0.1); x = lerp(x, -4.2, w); z = lerp(z, 2.6, w); p = gaitPose(t * 1.6, false); standAt(ch, [x, 0, z], [-4.2 - LPOS[i][0], 0, 2.6 - LPOS[i][1]]); applyPose(ch, p); return; }
  applyPose(ch, p); standAt(ch, [x, 0, z], [-x, 0, -z + 0.4]);
  const b = S.bub[i]; if (b) { const tb = S.t0 + (S.t0 < D1 ? (t < 6 ? 0.5 + i * 0.8 : 6.3 + i * 0.7) : 0.3 + i * 0.12); if (t > tb) bubbles[i] = { s: b, t0: tb }; }
}
// ---------- 2D overlay helpers ----------
function bubble(ch, b, t) {
  const hd = scr(ch.neck, 0, 0.17, 0); const a = prog(t, b.t0, b.t0 + 0.12), s = lerp(1.5, 1, easeOut(prog(t, b.t0, b.t0 + 0.22)));
  if (a <= 0) return; octx.save(); octx.globalAlpha = a; const fs = b.s === '...' ? 46 : 40; octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '2px';
  const w = octx.measureText(b.s).width + 44, h = fs + 34; const bx = clamp(hd.x, w / 2 + 16, W - w / 2 - (TT ? 150 : 16)), by = hd.y - 150 - (ch === laughers[1] || ch === laughers[3] ? 0 : 75);
  octx.translate(bx, by); octx.scale(s, s); octx.rotate((rnd(b.s.length + Math.floor(b.t0 * 7)) - 0.5) * 0.14);
  octx.fillStyle = b.s === '...' ? 'rgba(20,20,24,.92)' : '#fff'; octx.strokeStyle = DARK; octx.lineWidth = 6;
  octx.beginPath(); octx.roundRect(-w / 2, -h / 2, w, h, h / 2); octx.moveTo(-14, h / 2 - 2); octx.lineTo(clamp(hd.x - bx, -40, 40) * 0.5, h / 2 + 34); octx.lineTo(16, h / 2 - 2); octx.closePath();
  octx.stroke(); octx.fill(); octx.fillStyle = b.s === '...' ? '#9a9da4' : DARK; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(b.s, 1, 3); octx.restore();
}
function pill(label, y, red, alpha = 1, scale = 1, w = 330, fs = 62) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}
function bigCaption(lines, t0, t1, t, y = 410) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}
function sparks(t, k) { if (k <= 0) return; const p = scr(hero.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 460, y = p.y + 80 - ph * 420;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.8; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore(); }
function sweat(t, k) { if (k <= 0) return; const hd = scr(hero.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i / 6) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff'; octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 80, hd.y - 10 + ph * 110, 5, 9, 0, 0, 7); octx.fill(); }
  octx.restore(); }

function chalk(t, t0, k = 1) { const d = t - t0; if (d < 0 || d > 0.8) return; octx.save();
  for (const s of ['L', 'R']) { const hp = scr(hero.arms[s].hand); for (let i = 0; i < 14; i++) { const a = rnd(i + (s === 'L' ? 0 : 40)) * Math.PI * 2, r = (20 + 90 * rnd(i + 9)) * easeOut(d / 0.8);
    octx.globalAlpha = k * 0.55 * (1 - d / 0.8); octx.fillStyle = '#f4f4f6'; octx.beginPath(); octx.arc(hp.x + Math.cos(a) * r, hp.y + Math.sin(a) * r * 0.6 - d * 40, 6 + 10 * rnd(i + 3) * d, 0, 7); octx.fill(); } }
  octx.restore(); }
// breath vapor at night
function counter(t, alpha) {
  if (alpha <= 0) return; const v = showH(maxH), x = 70, y = 1345; const done = maxH >= TOPH - 0.01; const bump = 1 + 0.3 * pulse(t, 11.4, 0.3) + 0.3 * pulse(t, 44.75, 0.25);
  octx.save(); octx.globalAlpha = alpha; octx.fillStyle = 'rgba(6,6,8,.82)'; octx.strokeStyle = done ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.25)'; octx.lineWidth = 3;
  if (done) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(x, y - 95, 330, 170, 22); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('MAX HEIGHT', x + 30, y - 56, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'left');
  octx.save(); octx.translate(x + 30, y + 18); octx.scale(bump, bump); text(done ? 'TOP' : `${v.toFixed(1)} m`, 0, 0, done ? 104 : 84, 900, done ? '#ff2a3d' : v < 0.5 ? '#9a9da4' : '#fff', 0, 1, 'left', done ? 'rgba(255,42,61,.9)' : null); octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.12)'; octx.fillRect(x + 30, y + 62, 270, 6); octx.fillStyle = '#ff2a3d'; octx.fillRect(x + 30, y + 62, 270 * Math.min(1, v / 6), 6);
  octx.restore(); }
function ringWaves(t) { const d = t - 45.0; if (d < 0 || d > 2.5) return; const b = scr(bellG, 0, -0.45, 0); octx.save(); octx.strokeStyle = '#ffd060'; octx.lineWidth = 6; octx.shadowColor = '#ffb020'; octx.shadowBlur = 20;
  for (let i = 0; i < 4; i++) { const ph = (d * 1.4 - i * 0.22); if (ph < 0 || ph > 1) continue; octx.globalAlpha = (1 - ph) * 0.9; const r = 30 + ph * 260; octx.beginPath(); octx.arc(b.x, b.y, r, -2.4, -0.7); octx.stroke(); octx.beginPath(); octx.arc(b.x, b.y, r, 0.7, 2.4); octx.stroke(); } octx.restore(); }
function camAt(t) {
  const h = heroH;
  if (t < D1) { const u = prog(t, 0, D1); return { cp: [lerp(0.2, -0.1, u), 1.5, lerp(7.2, 5.8, u)], look: [0, 1.55, 0], fov: 40 }; }
  if (t < LOW) { const S = shotAt(t), u = prog(t, S.t0, S.t1);
    if (S.cam === 'wide') return { cp: [lerp(-0.3, 0.3, u), 1.6 + 0.35 * h, 9.2 - 0.6 * u], look: [0, Math.max(2.2, h + 1.0), 0], fov: 46 };
    if (S.cam === 'side') return { cp: [-2.7, h + 1.3, 4.0 - 0.4 * u], look: [0, h + 1.0, 0], fov: 40 };
    if (S.cam === 'below') return { cp: [0.8, 0.5, 2.4 - 0.3 * u], look: [0, h + 1.4, 0], fov: 54 };
    return { cp: [1.0, h + 3.0 - 0.3 * u, 2.6], look: [0, h + 0.4, 0], fov: 48 }; }
  if (t < D2) { const u = ease(prog(t, LOW, D2)); return { cp: [lerp(-0.8, 0.3, u), h + lerp(0.6, 1.0, u), lerp(5.0, 3.2, u)], look: [0, h + 1.0, 0], fov: 42 }; }
  if (t < 45.8) return { cp: [1.3, h + 0.1, 3.6], look: [0.25, h + 1.5, 0], fov: 50 };
  const u = ease(prog(t, 45.8, 48.0)); return { cp: [lerp(1.3, 0, u), lerp(h + 0.1, 2.0, u), lerp(3.6, 10.5, u)], look: [lerp(0.25, 0, u), lerp(h + 1.6, 3.9, u), 0], fov: lerp(52, 50, u) };
}
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const low = prog(t, LOW, LOW + 0.6) * (t < D2 ? 1 : 0), fin = t >= D2 ? 1 : 0, nightK = t >= LOW ? 1 : 0, TOPR = 45.0;
  if (t < CARD) {
    heroAt(t); laughers.forEach((_, i) => laugherAt(i, t));
    const day = !nightK; lampL.forEach(l => l.intensity = day ? 9 : fin ? 4 : 0); LAMP.forEach(m => m.material.emissiveIntensity = day ? 2 : fin ? 0.6 : 0.05);
    winM.emissive.setHex(day ? 0xcfe2ff : 0x060a18); winM.emissiveIntensity = day ? 0.55 : 0.5; key.intensity = day ? 1.6 : 0.15; hemi.intensity = day ? 1.0 : 0.2;
    scene.background.setHex(0x0a0c12); scene.fog.color.setHex(day ? 0x2a2f3a : 0x05070d); scene.fog.density = day ? 0.006 : 0.03;
    spot.intensity = nightK ? 60 : 0; spot.target.position.set(0, heroH + 1, 0);
    rim.position.set(0, heroH + 1.4, -0.7); rim.intensity = 4 + 6 * low + 14 * fin * (0.6 + 0.4 * pulse(t, TOPR, 0.6));
    const sw = t > TOPR ? 0.55 * Math.sin((t - TOPR) * 13) * Math.exp(-(t - TOPR) / 1.4) : 0; bellG.rotation.z = sw; goldM.emissiveIntensity = 1 + 3 * pulse(t, TOPR, 0.8);
    const cam = camAt(t); const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.4) + 0.06 * pulse(t, TOPR, 0.3) + 0.008 * low; const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
    bloom.strength = 0.45 + 0.35 * fin; renderer.toneMappingExposure = day ? 1.2 : 1.35;
    composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    chalk(t, 1.4, 1); chalk(t, 6.2, 0.8); chalk(t, 9.7, 1); for (const S of SHOTS) chalk(t, S.t0 + 0.02, 0.6); chalk(t, D2, 1.2);
    sparks(t, fin * 1.2 + (t > D1 && t < LOW ? 0.3 : 0));
    hero.glowK = 0.45 + 0.4 * fin;
    drawSticks([hero, ...laughers], null, t);
    sweat(t, low + (t < D1 ? 0.6 : 0)); ringWaves(t);
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.35 + 0.3 * nightK})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (low > 0) overlay('#0a1530', 0.15 * low);
    if (!CLEAN) {
      bubbles.forEach((b, i) => { if (b && laughers[i].root.visible) bubble(laughers[i], b, t); });
      const hy = TT ? 230 : 190; const pa = prog(t, 0.05, 0.35); const dd = dayAt(t);
      pill(`DAY ${dd}`, hy, dd === 365, pa, (t > D1 && t < LOW ? 1 + 0.08 * pulse(t, shotAt(t).t0, 0.2) : 1) * (1 + 0.18 * pulse(t, D2, 0.35)), dd >= 100 ? 360 : 330);
      text(t < LOW ? 'ROPE CLIMB  ·  GYM CLASS' : t < D2 ? 'ROPE CLIMB  ·  11:48 PM' : 'ROPE CLIMB  ·  THE BELL', W / 2, hy + 92, 30, 800, 'rgba(255,255,255,.85)', 6, pa);
      counter(t, prog(t, 0.2, 0.5) * (t < 46 ? 1 : 1 - prog(t, 46, 46.3)));
      const C = [[[['ROPE CLIMB', '#fff', 84], ['TEST.', RED, 120]], 1.0, 5.8], [[["HE COULDN'T", '#fff', 80], ['CLIMB IT.', RED, 92]], 6.0, 9.7], [[['BUT HE HELD ON.', '#fff', 86]], 9.9, 11.3], [[['ONE METER.', RED, 120]], 11.4, 11.95],
        [[['HE CAME', '#fff', 92], ['BACK.', RED, 92]], 12.1, 14.6], [[['EVERY', '#fff', 92], ['DAY.', RED, 92]], 14.8, 17.3], [[['THEY GOT', '#fff', 92], ['QUIET.', RED, 92]], 17.5, 20.0], [[['HIGHER.', '#fff', 100]], 20.2, 22.7],
        [[['AND', '#fff', 92], ['HIGHER.', RED, 92]], 22.9, 25.4], [[['THEY', '#fff', 92], ['LEFT.', RED, 92]], 25.6, 28.1], [[['HE', '#fff', 92], ['STAYED.', RED, 92]], 28.3, 30.8], [[['NO CROWD.', '#fff', 92], ['NO EXCUSES.', RED, 92]], 31.0, 33.4],
        [[['JUST THE', '#fff', 92], ['ROPE.', RED, 92]], 33.6, 35.9], [[['ALONE.', '#fff', 96]], 36.2, 39.6], [[['ARMS', '#fff', 92], ['ON FIRE.', RED, 92]], 39.8, 42.4], [[['ONE MORE', '#fff', 96], ['PULL.', RED, 96]], 42.5, 43.75],
        [[['TOO WEAK?', RED, 140]], 46.6, 49.9], [[['LOOK', '#fff', 110], ['UP.', RED, 130]], 50.0, 52.3], [[["THEY'RE STILL", '#fff', 84], ['AT THE', '#fff', 84], ['BOTTOM.', RED, 104]], 52.4, 55.9]];
      for (const [l, a, b] of C) bigCaption(l, a, b, t);
      bigCaption([['DING.', RED, 170]], TOPR, 46.4, t, 430);
      if (!TT) text('EVERYONE QUITS. ONE STAYS.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.85 * pulse(t, D2, 0.3));
    for (const S of SHOTS.slice(1)) overlay('#fff', 0.22 * pulse(t, S.t0, 0.12));
    overlay('#ff2a3d', 0.25 * pulse(t, TOPR, 0.25) + 0.15 * pulse(t, 11.4, 0.2));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('They laughed from the bottom.', W / 2, 860 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('THE TOP', 1, 0); octx.fillText('IS QUIET.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
