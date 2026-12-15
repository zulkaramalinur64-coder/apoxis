// ================= KRAKEN SHIP — 3 sailors, a night sea, a kraken. 40 s =================
const D1 = 5, D2 = 33;
const DECK = 3.2;
const gY = x => DECK;

// ---------- textures ----------
const skyT = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02040c'); gr.addColorStop(0.55, '#0a1530'); gr.addColorStop(0.8, '#1c2c50'); gr.addColorStop(1, '#2a3a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; g.fillRect(Math.random() * w, Math.random() * h * 0.6, 1, 1); } });
const plankT = TX(512, 512, (g, w, h) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = `hsl(28,${30 + Math.random() * 15}%,${22 + Math.random() * 10}%)`; g.fillRect(0, y, w, 30); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y + 30, w, 2); } speck(g, w, h, 20000, 0.25); });
const sailT = TX(256, 256, (g, w, h) => { g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 42) { g.fillStyle = 'rgba(120,100,70,.35)'; g.fillRect(x, 0, 2, h); } speck(g, w, h, 8000, 0.15); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(90,70,50,.15)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 20, 0, 7); g.fill(); } });
const tentT = TX(256, 256, (g, w, h) => { g.fillStyle = '#6a2440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,8,20' : '160,70,100'},${0.2 + Math.random() * 0.3})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 7); g.fill(); } for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(230,180,190,.6)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 5, 0, 7); g.fill(); } });

// ---------- sea, sky ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0x182a48, 0.009);
const seaM = std(0x1a3050, 0.18, 0.55);
{ const g = new THREE.PlaneGeometry(600, 600, 200, 200); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.15 * Math.sin(p.getX(i) * 0.6) + 0.12 * Math.sin(p.getY(i) * 0.9 + p.getX(i) * 0.3)); g.computeVertexNormals(); const s = new THREE.Mesh(g, seaM); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; scene.add(s); }
{ const m = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf0f0e0 })); m.position.set(160, 95, -260); scene.add(m); }

// ---------- ships ----------
const woodM = std(0xffffff, 0.8, 0, { map: plankT }), darkW = std(0x3a2618, 0.85, 0, { flatShading: true }), ropeM = std(0xb8a078, 0.9), sailM = std(0xffffff, 0.9, 0, { map: sailT, side: THREE.DoubleSide });
function buildShip(G, x0, x1, masts) { const L = x1 - x0, cx = (x0 + x1) / 2;
  const bxg = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; G.add(o); return o; };
  bxg(L - 6, 4.2, 6, darkW, cx - 1, DECK - 2.1, 0); bxg(L - 6, 0.1, 5.9, woodM, cx - 1, DECK + 0.01, 0);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 4.2, 3), darkW); b.position.set(x1 - 4, DECK - 2.1, 0); b.scale.z = 0.88; b.castShadow = true; G.add(b); const d = new THREE.Mesh(new THREE.CylinderGeometry(3.38, 3.38, 0.1, 3), woodM); d.position.set(x1 - 4, DECK + 0.01, 0); d.scale.z = 0.87; G.add(d); }
  bxg(5, 2.2, 6.2, darkW, x0 + 2.5, DECK + 1.1, 0); bxg(5, 0.1, 6.1, woodM, x0 + 2.5, DECK + 2.21, 0);
  for (const z of [-3, 3]) bxg(L - 6, 0.7, 0.14, darkW, cx - 1, DECK + 0.35, z);
  { const pts = []; for (const z of [-1, 1]) for (let i = 0; i <= 4; i++) { const x = x1 - 4 + 1.7 * Math.cos(i / 4 * 2.09 * z) * 0 + (x1 - 2 - (x1 - 4)) * 0; } }
  for (const [x, z] of [[x1 - 5.4, 2.6], [x1 - 5.4, -2.6], [x1 - 3.6, 1.6], [x1 - 3.6, -1.6], [x1 - 1.6, 0.4], [x1 - 1.6, -0.4]]) bxg(0.14, 0.9, 0.14, darkW, x, DECK + 0.45, z);
  cylBetween([x1 - 0.6, DECK + 0.4, 0], [x1 + 5, DECK + 3.4, 0], 0.16, 0.08, darkW, 6, G);
  const out = []; masts.forEach(({ x, h, yards }) => { cylBetween([x, DECK - 1, 0], [x, DECK + h, 0], 0.26, 0.17, darkW, 8, G); const ys = [];
    yards.forEach(([y, w]) => { cylBetween([x, DECK + y, -w], [x, DECK + y, w], 0.1, 0.1, darkW, 6, G); ys.push(DECK + y); });
    cylBetween([x, DECK + h, 0], [x1 + 5, DECK + 3.4, 0], 0.025, 0.025, ropeM, 4, G);
    for (const s of [-1, 1]) { cylBetween([x - 0.8, DECK + 0.6, s * 2.95], [x - 0.15, DECK + h * 0.75, s * 0.25], 0.03, 0.03, ropeM, 4, G); cylBetween([x + 0.8, DECK + 0.6, s * 2.95], [x + 0.15, DECK + h * 0.75, s * 0.25], 0.03, 0.03, ropeM, 4, G);
      for (let k = 1; k < 18; k++) { const u = k / 18; const a = [lerp(x - 0.8, x - 0.15, u), lerp(DECK + 0.6, DECK + h * 0.75, u), lerp(s * 2.95, s * 0.25, u)], b = [lerp(x + 0.8, x + 0.15, u), a[1], a[2]]; cylBetween(a, b, 0.015, 0.015, ropeM, 3, G); } }
    out.push({ x, h, ys }); });
  const lan = new THREE.PointLight(0xffa040, 18, 16, 1.6); lan.position.set(x0 + 4.5, DECK + 3.4, 2.5); G.add(lan); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060 })); lm.position.copy(lan.position); G.add(lm);
  const lan2 = new THREE.PointLight(0xffa040, 12, 14, 1.6); lan2.position.set(cx + 2, DECK + 2.6, -2.6); G.add(lan2); const lm2 = lm.clone(); lm2.position.copy(lan2.position); G.add(lm2);
  return out; }
const SH1 = new THREE.Group(); scene.add(SH1); const MA1 = buildShip(SH1, 0, 30, [{ x: 7, h: 17, yards: [[9, 4], [14, 3]] }, { x: 15, h: 15.4, yards: [[9.5, 4.2], [13.2, 3.2]] }, { x: 23, h: 12, yards: [[9.4, 3.6]] }]);
const SH2 = new THREE.Group(); SH2.position.set(1.5, 0, -16); scene.add(SH2); buildShip(SH2, 0, 31, [{ x: 8, h: 16, yards: [[9, 4], [13.5, 3]] }, { x: 17, h: 16.5, yards: [[9.5, 4.2]] }, { x: 27, h: 15, yards: [[13.8, 7.6]] }]);
// sails (ship 1 mast 1 & 2 set, mast 3 = the one he cuts)
function sail(G, x, y0, y1, w) { const g = new THREE.PlaneGeometry(2 * w, y1 - y0, 10, 10); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = (p.getY(i) + (y1 - y0) / 2) / (y1 - y0); p.setZ(i, 0.7 * (1 - u * u) * Math.sin(Math.PI * v)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, sailM); m.rotation.y = Math.PI / 2; m.position.set(x + 0.25, (y0 + y1) / 2, 0); m.castShadow = true; G.add(m); return m; }
sail(SH1, 7, DECK + 9.2, DECK + 13.8, 2.8); sail(SH1, 15, DECK + 9.7, DECK + 13.0, 3.0); const SAIL3 = sail(SH1, 23, DECK + 1.9, DECK + 9.2, 3.2); SAIL3.position.x = 23.35;
sail(SH2, 8, DECK + 9.2, DECK + 13.3, 2.8); sail(SH2, 17, DECK + 3, DECK + 9.3, 3.2);
const CUT = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.3), new THREE.MeshBasicMaterial({ color: 0x050505 })); SH1.add(CUT);
// hatch on ship 1
const HATCH = new THREE.Vector3(10.5, DECK, -1.0);
{ const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.4), darkW); f.position.set(HATCH.x, DECK + 0.08, HATCH.z); SH1.add(f); const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: 0x050302 })); hole.rotation.x = -Math.PI / 2; hole.position.set(HATCH.x, DECK + 0.22, HATCH.z); SH1.add(hole); }
const LID = new THREE.Group(); LID.position.set(HATCH.x - 0.7, DECK + 0.22, HATCH.z); SH1.add(LID); { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.2), woodM); l.position.x = 0.7; l.castShadow = true; LID.add(l); }
// cable mast2 -> mast3, swing rope from ship 2
const CAB0 = new THREE.Vector3(15, DECK + 15.0, 0), CAB1 = new THREE.Vector3(23, DECK + 11.0, 0);
cylBetween(CAB0.toArray(), CAB1.toArray(), 0.035, 0.035, ropeM, 5, SH1);
const PIV = new THREE.Vector3(27, DECK + 13.8, 7.4), RL = 13.6;     // ship-2 local pivot (yard end toward ship 1)
const ROPE = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 5), ropeM); scene.add(ROPE);

// ================= KRAKEN TENTACLES =================
const tentM = std(0xffffff, 0.45, 0.1, { map: tentT });
const NS = 20;
function makeTent(r0) { const segs = [], joints = []; for (let i = 0; i < NS; i++) { const a = r0 * (1 - i / NS) + 0.06, b = r0 * (1 - (i + 1) / NS) + 0.06; const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, 1, 9), tentM); m.castShadow = true; scene.add(m); segs.push(m); const j = new THREE.Mesh(new THREE.SphereGeometry(b, 9, 6), tentM); scene.add(j); joints.push(j); } return { segs, joints, r0 }; }
// [t, x, y, z] tip keys in world (ship-1 local for ship-bound ones), base point, curl
const TK = [
  { base: [13, -2, 7], r: 0.75, ship: true, K: [[0, 13, -5, 7], [3.9, 13, -3, 7], [4.7, 12.5, 9, 5.2], [5.6, 15, 10, 3], [6.2, 18.2, DECK + 0.4, 0.8], [6.9, 17, 9, 5], [10.6, 15.5, 10, 6], [11.6, 15.6, DECK + 10, 2.4], [12.4, 17, 8, 6], [15.0, 21, 6, 4], [15.6, 23.3, DECK + 6.4, 0.5], [19.0, 23.3, DECK + 6.2, 0.5], [20.4, 30, 5, 6], [21.6, 26.5, DECK + 0.5, -1.5], [22.2, 24.5, DECK + 0.6, -3.5], [23.4, 22, 2, -7], [24.4, 15, -5, -7], [41, 15, -5, -7]] },
  { base: [22, -2, 7.5], r: 0.62, ship: true, K: [[0, 22, -5, 7.5], [9.8, 22, -4, 7.5], [10.3, 21.8, 7, 5.2], [10.6, 21.0, DECK + 1.2, 2.3], [11.6, 24, 11, 8.5], [12.6, 25, -4, 9.5], [41, 25, -4, 9.5]] },
  { base: [9, -2, -7], r: 0.62, ship: true, K: [[0, 9, -5, -7], [7.6, 9, -4, -7], [8.1, 9.5, 8, -4.5], [8.55, HATCH.x + 0.1, DECK + 0.45, HATCH.z], [9.2, 9.6, 6, -4.5], [10.2, 9, -4, -7], [25.5, 9, -4, -7], [26.6, 12, 7, -4.5], [28, 14.5, DECK + 0.6, -2.6], [41, 14.5, DECK + 0.6, -2.6]] },
  { base: [5, -2, 7], r: 0.7, ship: true, K: [[0, 5, -5, 7], [26.0, 5, -4, 7], [27.0, 6, 8, 5], [28.6, 6.8, DECK + 5, 0.2], [41, 6.8, DECK + 5, 0.2]] },
  { base: [27, -2, -7], r: 0.66, ship: true, K: [[0, 27, -5, -7], [27.5, 27, -4, -7], [28.6, 26, 9, -4], [30.0, 23.2, DECK + 7, -0.3], [41, 23.2, DECK + 7, -0.3]] },
  { base: [18, -2, 9], r: 0.8, ship: false, K: [[0, 18, -5, 9], [31.0, 18, -4, 9], [32.2, 19, 12, 6], [34.0, 16, 11, 4], [36.0, 14, 8, 3], [41, 14, 8, 3]] }];
const TS = TK.map(o => { const X = smoothTable(t => kf(o.K, t, 1), 9), Y = smoothTable(t => kf(o.K, t, 2), 9), Z = smoothTable(t => kf(o.K, t, 3), 9); return t => new THREE.Vector3(tb(X, t), tb(Y, t), tb(Z, t)); });
const TENT = TK.map(o => makeTent(o.r));
const W1 = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(SH1.matrixWorld);
const W2 = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(SH2.matrixWorld);
function poseTent(k, t) { const o = TK[k], T = TENT[k]; let tip = TS[k](t); if (o.ship) tip = W1(tip.x, tip.y, tip.z); else if (t > 34.6) tip.y -= sinkY(t) * 0.5;
  const B = new THREE.Vector3(...o.base); if (o.ship) { const w = W1(B.x, B.y, B.z); B.x = w.x; B.z = w.z; }
  const vis = tip.y > -1.5; T.segs.forEach(s => s.visible = vis); T.joints.forEach(s => s.visible = vis); if (!vis) return;
  const C = B.clone().lerp(tip, 0.5); C.y = Math.max(B.y, tip.y) + 2.5; const side = new THREE.Vector3(tip.z - B.z, 0, B.x - tip.x).normalize();
  const P = []; for (let i = 0; i <= NS; i++) { const s = i / NS; const a = B.clone().multiplyScalar((1 - s) * (1 - s)).addScaledVector(C, 2 * s * (1 - s)).addScaledVector(tip, s * s);
    const wig = 0.35 * Math.sin(s * 6 - t * 3 + k) * Math.sin(Math.PI * s); a.addScaledVector(side, wig); const cu = Math.pow(Math.max(0, s - 0.75) / 0.25, 1.5) * 0.7; a.y += cu * Math.sin(t * 4 + k) * 0.6; a.addScaledVector(side, cu * Math.cos(t * 4 + k) * 0.6); P.push(a); }
  for (let i = 0; i < NS; i++) { place(T.segs[i], P[i], P[i + 1]); T.joints[i].position.copy(P[i + 1]); } }

// ---------- timeline ----------
const sinkY = t => 13 * Math.pow(ease(prog(t, 34.8, 40)), 1.2);
const V = 3.4, X0 = 5 + 1.1 * 3.2;
const walkX = t => 5 + 1.1 * Math.min(t, 3.2);
const TC = [8.0, 12.2];                 // climb shrouds
const TZ = [12.55, 12.8, 15.0, 15.25];  // grab cable, zip, arrive
const TK3 = [16.6, 16.9, 19.5];         // jump to sail, knife slide, land
const TJ = [21.3, 21.9];                // hop over tentacle
const TSW = [33.0, 33.3, 34.3, 34.65];  // leap, grab rope, release, land on ship 2
const RAIL = [28.0, -2.2];
function survivors(t) { return 3 - (t > 8.5) - (t > 11.0); }
const SHROUD = u => [lerp(15, 15, u), lerp(DECK + 0.6, DECK + 15.4 * 0.75, u), lerp(2.95, 0.25, u)];
const ropeA = t => t < TSW[1] ? -0.32 - 0.16 * Math.sin(t * 1.5) * clamp((t - 24) / 3) - 0.1 * ease(prog(t, 31.5, TSW[1])) : t < TSW[2] ? lerp(-0.6, 0.5, ease(prog(t, TSW[1], TSW[2]))) : 0.5 * Math.cos((t - TSW[2]) * 1.6) * Math.exp(-(t - TSW[2]) * 0.4);
const ropeEnd = t => { SH2.updateMatrixWorld(true); const p = W2(PIV.x, PIV.y, PIV.z); const a = ropeA(t); return [p, new THREE.Vector3(p.x, p.y - RL * Math.cos(a), p.z - RL * Math.sin(a))]; };
const KNIFE = t => ({ ...HANG(0.2), lean: 0.15, L: [0.6, -0.5, 0.2], R: [0.1, -0.2, 0.2], aL: [0.5, 2.5, 0.3, 0], aR: [0.4, 1.2, 1.4, 0] });

function story(t) { reset(); fx = [];
  // ship motion
  const tilt = 0.07 * ease(prog(t, 26.2, 32.6)); SH1.rotation.set(0.012 * Math.sin(t * 0.8) + tilt + 0.3 * ease(prog(t, 34.8, 39.5)), 0, 0.008 * Math.sin(t * 0.6) + 0.12 * ease(prog(t, 35, 40))); SH1.position.y = 0.06 * Math.sin(t * 0.9) - sinkY(t);
  SH2.rotation.set(0.012 * Math.sin(t * 0.7 + 1), 0, 0.008 * Math.sin(t * 0.5 + 1)); SH2.position.y = 0.06 * Math.sin(t * 0.8 + 1);
  SH1.updateMatrixWorld(true); SH2.updateMatrixWorld(true);
  TENT.forEach((T, k) => poseTent(k, t));
  // lid: open while A hides, slammed by the tentacle
  LID.rotation.z = t < 7.0 ? 0 : t < 8.5 ? 1.7 * ease(prog(t, 7.0, 7.4)) : 1.7 * (1 - ease(prog(t, 8.5, 8.62))) + 0.25 * win(t, 8.62, 10.2, 0.15);
  heroAt(t); crewAt(t);
  // rope
  { const [p, e] = ropeEnd(t); if (t > TSW[1] && t < TSW[2]) { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V4); e.copy(V4); } place(ROPE, p, e); }
  // sail cut
  { const y = t < TK3[1] ? DECK + 9.1 : lerp(DECK + 9.1, DECK + 2.0, ease(prog(t, TK3[1], TK3[2] - 0.1))); const top = DECK + 9.1; CUT.visible = t > TK3[1]; CUT.position.set(23.42, (top + y) / 2, 0.6); CUT.scale.y = Math.max(0.01, top - y); }
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5, DECK + 2.2, 6.8], look: [x - 1, DECK + 1.3, 0], fov: 56 }; }
  else if (t < D1) { const x = walkX(Math.min(t, 3.2)); cam = { cp: [x - 1.2, DECK + 3.0, -6.8], look: [x + 1.8, DECK + 2.2, 5], fov: 60 }; }
  else if (t < 7.2) cam = { cp: [hx + 4.5, hy + 2.2, 7.5], look: [hx - 1, hy + 0.6, 0], fov: 58 };
  else if (t < 9.7) { const h = W1(HATCH.x, DECK, HATCH.z); cam = { cp: [h.x + 2.5, h.y + 2.6, h.z + 7], look: [h.x, h.y + 0.8, h.z], fov: 58 }; }
  else if (t < 11.8) { B.pelvis.getWorldPosition(V4); cam = { cp: [V4.x - 2.5, Math.max(5, V4.y + 1.2), 9], look: [V4.x + 0.3, V4.y + 1.0, 2], fov: 60 }; }
  else if (t < TZ[0]) cam = { cp: [hx + 4, hy + 0.5, 8], look: [hx, hy + 0.8, 0], fov: 58 };
  else if (t < TZ[3]) cam = { cp: [hx - 1.5, hy + 0.5, 8.5], look: [hx + 1.5, hy - 0.2, 0], fov: 60 };
  else if (t < TK3[0]) cam = { cp: [hx + 3, hy + 0.2, 7], look: [hx - 0.5, hy - 1.2, 0], fov: 60 };
  else if (t < TK3[2]) cam = { cp: [30, Math.max(DECK + 2.5, hy + 0.5), 6], look: [23.5, hy - 0.3, 0.3], fov: 60 };
  else if (t < 23.4) cam = { cp: [hx - 2.5, hy + 1.6, 6.8], look: [hx + 1.5, hy + 0.6, 0], fov: 58 };
  else if (t < 26.4) cam = { cp: [hx - 2.2, hy + 1.8, 3.2], look: [hx + 1.5, 6, -10], fov: 60 };
  else if (t < 28.6) cam = { cp: [24, 7.5, 10], look: [26.5, 5, -3], fov: 58 };
  else if (t < 30.8) cam = { cp: [hx + 1.8, hy + 0.3, hz + 3.4], look: [hx - 1.2, hy + 1.8, hz - 2], fov: 60 };
  else if (t < 32.78) cam = { cp: [hx - 2.2, hy + 1.5, 2.8], look: [hx + 1.2, 5.5, -10], fov: 58 };
  else if (t < TSW[3] + 0.2) cam = { cp: [hx + 11, hy + 1.5, hz + 2], look: [hx, hy + 0.3, hz], fov: 60 };
  else if (t < 37.2) cam = { cp: [hx - 1.2, hy + 2.3, hz - 4.5], look: [hx + 1, hy - 0.2, hz + 12], fov: 58 };
  else { const u = ease(prog(t, 37.2, 40)); cam = { cp: [lerp(30, 29.6, u), DECK + 3.0, lerp(-21, -20, u)], look: [25, 2.5, 2], fov: 58 }; }
  return cam; }

function heroAt(t) {
  const deck = (x, z) => W1(x, DECK, z);
  const R1 = (x, z, pose, fwd, dy = 0) => { const p = deck(x, z); runAt(hero, p.x, p.z, pose, fwd, p.y + dy); };
  if (t < 3.2) { const x = walkX(t); R1(x, 0.6, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(3.2); const turn = ease(prog(t, 3.5, 3.9)); R1(x, 0.6, t > 4.5 ? mixPose(LOOKUP(t), SHOCK, prog(t, 4.6, 4.8)) : breathe(LOOKBACK, t), [Math.cos(turn * 1.3), 0, Math.sin(turn * 1.3)]); return; }
  if (t < 6.0) { const u = prog(t, D1, 6.0); const x = lerp(8.5, 13.5, u); R1(x, 0.6, runPose(x * Math.PI / 1.1, 1), [1, 0, 0]); return; }
  if (t < 6.6) { R1(13.6, 0.6, mixPose(SKID, SHOCK, prog(t, 6.2, 6.5)), [1, 0, 0]); return; }
  if (t < TC[0]) { const u = prog(t, 6.6, TC[0]); const x = lerp(13.6, 15, u), z = lerp(0.6, 2.4, u); R1(x, z, runPose(u * 9, 1), [0.6, 0, 0.8]); return; }
  if (t < TC[1]) { const u = prog(t, TC[0], TC[1]); const s = SHROUD(u); const p = W1(...s); runAt(hero, p.x, p.z + 0.35, LADDER(u * 26), [0, 0, -1], p.y - 1.0); return; }
  if (t < TZ[0]) { const p = W1(15, DECK + 13.2, 0.2); runAt(hero, p.x + 0.2, p.z, mixPose(CROUCHJ, LOOKBACK, prog(t, TC[1], TC[1] + 0.2) * 0.4), [1, 0, 0], p.y + 0.1); return; }
  if (t < TZ[1]) { const u = prog(t, TZ[0], TZ[1]); const a = W1(15.25, DECK + 13.3, 0.2), b = CAB0.clone().lerp(CAB1, 0.04); const bw = W1(b.x, b.y, 0.15); handsAt(hero, [lerp(a.x + 0.2, bw.x, u), lerp(a.y + 2, bw.y, u) + 0.4 * Math.sin(Math.PI * u), 0.15], mixPose(JUMP, HANG(0.3), u), [0, 1]); return; }
  if (t < TZ[2]) { const u = Math.pow(prog(t, TZ[1], TZ[2]), 1.3); const b = CAB0.clone().lerp(CAB1, lerp(0.04, 0.96, u)); const bw = W1(b.x, b.y - 0.05, 0.15); handsAt(hero, [bw.x, bw.y, 0.15], HANG(0.5 + 0.2 * Math.sin(t * 4)), [0.15, 1]); return; }
  if (t < TK3[0]) { const u = prog(t, TZ[2], TZ[3]); const p = W1(23.25, DECK + 9.5, 0.25); runAt(hero, p.x, p.z, mixPose(HANG(0.5), BALANCE(t), u), [1, 0, 0], p.y); return; }
  if (t < TK3[1]) { const u = prog(t, TK3[0], TK3[1]); const p = W1(lerp(23.25, 23.75, u), DECK + 9.0 + 0.3 * Math.sin(Math.PI * u), 0.6); handsAt(hero, [p.x, p.y, p.z], mixPose(BALANCE(t), KNIFE(t), u), [0, 1]); return; }
  if (t < TK3[2]) { const u = ease(prog(t, TK3[1], TK3[2] - 0.1)); const p = W1(23.75, lerp(DECK + 9.0, DECK + 2.0, u), 0.6); handsAt(hero, [p.x, p.y, p.z], KNIFE(t), [0, 1]); return; }
  if (t < TJ[0]) { const u = prog(t, TK3[2], TJ[0]); const x = lerp(23.8, 25.6, u); R1(x, lerp(0.6, -0.6, u), u < 0.2 ? mixPose(CROUCHJ, runPose(1), u / 0.2) : runPose(x * Math.PI / 1.1, 1), [1, 0, 0]); return; }
  if (t < TJ[1]) { const u = prog(t, TJ[0], TJ[1]); const x = lerp(25.6, 27.2, u); R1(x, -0.6, mixPose(JUMP, TUCK, Math.sin(Math.PI * u)), [1, 0, 0], 1.3 * Math.sin(Math.PI * u)); return; }
  if (t < 23.0) { const u = prog(t, TJ[1], 23.0); R1(lerp(27.2, RAIL[0], u), lerp(-0.6, RAIL[1], u), u < 0.2 ? mixPose(CROUCHJ, runPose(1), u / 0.2) : runPose(u * 8, 1 - u), [0.4, 0, -0.9]); return; }
  if (t < 30.6) { let p = t < 26.4 ? EDGE_LOOK(t) : mixPose(BACKED(t), EDGE_LOOK(t), 0.5 + 0.5 * Math.sin(t * 0.9)); const s = Math.max(win(t, 26.6, 27.6, 0.2), win(t, 28.6, 29.2, 0.15)); p = mixPose(p, COWER(t), s); R1(RAIL[0], RAIL[1], p, [0.1, 0, -1]); return; }
  if (t < TSW[0]) { R1(RAIL[0], RAIL[1], mixPose(EDGE_LOOK(t), CROUCHJ, prog(t, 31.6, 32.4)), [0.1, 0, -1]); return; }
  if (t < TSW[1]) { const u = prog(t, TSW[0], TSW[1]); const p = deck(RAIL[0], RAIL[1]); const [, e] = ropeEnd(TSW[1]); handsAt(hero, [lerp(p.x, e.x, u), lerp(p.y + 2.2, e.y, u) + 0.6 * Math.sin(Math.PI * u), lerp(p.z, e.z, u)], mixPose(JUMP, HANG(0.3), u), [0, 1]); return; }
  if (t < TSW[2]) { const [, e] = ropeEnd(t); handsAt(hero, [e.x, e.y, e.z], HANG(0.5), [0, 1]); return; }
  if (t < TSW[3]) { const u = prog(t, TSW[2], TSW[3]); const [, e] = ropeEnd(TSW[2]); const d = W2(27, DECK, 1.2); runAt(hero, lerp(e.x, d.x, u), lerp(e.z, d.z, u), mixPose(FLY(0.6), CROUCHJ, prog(u, 0.6, 1)), [0, 0, -1], lerp(e.y - 2.3, d.y, u * u)); return; }
  const d = W2(27, DECK, 1.2); runAt(hero, d.x, d.z, t < 35.2 ? mixPose(CROUCHJ, LOOKBACK, prog(t, TSW[3], 35.2)) : t < 37.4 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 37.4, 37.9)), [0, 0, 1], d.y);
}

function crewAt(t) {
  const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.4] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t > 13) continue;
    const R1 = (x, z, pose, fwd, dy = 0) => { const p = W1(x, DECK, z); runAt(c, p.x, p.z, pose, fwd, p.y + dy); };
    if (t < 3.2) { const x = walkX(t) + ox; R1(x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(3.2) + ox; const turn = ease(prog(t, 3.4, 3.8)); R1(x, oz, t > 4.5 ? mixPose(LOOKUP(t), SHOCK, prog(t, 4.6, 4.8)) : breathe(LOOKBACK, t + ox), [Math.cos(turn * 1.3), 0, Math.sin(turn * 1.3)]); continue; }
    if (key === 'A') { const x0 = walkX(3.2) + ox;
      if (t < 7.0) { const u = prog(t, D1, 7.0); R1(lerp(x0, HATCH.x, u), lerp(oz, HATCH.z, u), runPose(u * 10, 1), [1, 0, -0.2]); continue; }
      const u = prog(t, 7.0, 7.7); const p = W1(HATCH.x, DECK, HATCH.z); runAt(c, p.x, p.z, t < 8.4 ? CROUCHJ : SCARED(t), [0, 0, 1], p.y - lerp(0, 1.45, ease(u))); c.clipY = p.y + 0.15; c.grey = prog(t, 8.5, 8.9); if (t > 8.9 && t < 10.4) c.tag = c.tagTxt; if (t > 10.4) c.root.visible = false; continue; }
    if (key === 'B') { const x0 = walkX(3.2) + ox;
      if (t < 6.6) { const u = prog(t, D1, 6.6); R1(lerp(x0, 21, u), lerp(oz, 2.2, u), runPose(u * 12, 1), [1, 0, 0.2]); continue; }
      if (t < 10.6) { R1(21, 2.2, t < 9.9 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, SHOCK, prog(t, 9.9, 10.1)), [-0.6, 0, 0.8]); continue; }
      const tip = TS[1](t); const w = W1(tip.x, tip.y, tip.z); pelAt(c, [w.x, w.y - 0.4, w.z], SCARED(t), [1, 0, 0]); c.grey = prog(t, 10.8, 11.2); if (t > 11.0 && t < 12.2) c.tag = c.tagTxt; continue; }
  }
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x6080c0, 0x202838, 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xc8d8ff, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 160 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
sun.position.set(60, 50, -40); sun.target.position.set(18, 0, -6);
renderer.toneMappingExposure = 1.45;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'cap', tag: 'HID BELOW', bulk: 0.1 }, { acc: 'glasses', tag: 'GRABBED', bulk: 0.06 }]);

const kIcon = col => { octx.lineWidth = 4; octx.beginPath(); octx.moveTo(-20, 8); octx.quadraticCurveTo(-10, -14, 0, 0); octx.quadraticCurveTo(8, 12, 18, -6); octx.stroke(); octx.beginPath(); octx.arc(18, -6, 3, 0, 7); octx.fill(); };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#c0d0ff', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 4.6, 0.3) + 0.08 * pulse(t, 6.2, 0.3) + 0.06 * pulse(t, 8.55, 0.25) + 0.05 * pulse(t, 10.6, 0.25) + 0.06 * pulse(t, 15.6, 0.3) + 0.05 * pulse(t, 21.6, 0.25) + 0.05 * clamp((t - 26.4) / 4) * (t < 32.8 ? 1 : 0) + 0.04 * pulse(t, TSW[3], 0.2) + 0.05 * clamp((t - 34.8) / 2) * (t < 39.5 ? 1 : 0);
  for (let k = 0; k < TK.length; k++) { const o = TK[k]; for (let i = 1; i < o.K.length; i++) { const [a, , y] = o.K[i], [, , y0] = o.K[i - 1]; if ((y0 < -2 && y > 0) && t > a - 0.9 && t < a + 0.6) { const B0 = o.ship ? W1(...o.base) : new THREE.Vector3(...o.base); fx.push(['splash', B0.x, 0, B0.z, a - 0.8, 1.3]); } } }
  if (t > 6.1 && t < 7.6) { const p = W1(18.2, DECK, 0.8); fx.push(['debris', p.x, p.y + 0.2, p.z, 6.2, 30, 0.7, ['#6a4a30', '#3a2618', '#a08060']]); }
  if (t > 8.5 && t < 9.8) { const p = W1(HATCH.x, DECK, HATCH.z); fx.push(['debris', p.x, p.y + 0.3, p.z, 8.55, 14, 0.5, ['#6a4a30', '#3a2618']]); }
  if (t > TK3[1] && t < TK3[2]) { hero.arms.R.hand.getWorldPosition(V4); fx.push(['burst', V4.x, V4.y, V4.z, t - 0.02, 5, '#fff0d0', 0.3]); }
  if (t > 15.5 && t < 17) { const p = W1(23, DECK + 6.4, 0.4); fx.push(['debris', p.x, p.y, p.z, 15.6, 16, 0.5, ['#3a2618', '#6a4a30']]); }
  if (t > 34.8 && t < 40) { fx.push(['splash', 14, 0, 3.5, Math.floor(t * 1.5) / 1.5, 1.4]); fx.push(['splash', 24, 0, -3.5, Math.floor(t * 1.5 + 0.5) / 1.5, 1.2]); }
  render3D(cam, shk, 0.5);
  if ((t > D1 && t < 6.0) || (t > TZ[1] && t < TZ[2]) || (t > TSW[1] && t < TSW[2])) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.5); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.5, 11.0], '1 ESCAPED', TSW[3], D2);
    { hero.pelvis.getWorldPosition(V3); let d = 99; for (let k = 0; k < TK.length; k++) { const s = TENT[k].segs[NS - 1]; if (s.visible) d = Math.min(d, s.position.distanceTo(V3)); } meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(d - 1, 0, 30), 16, 'KRAKEN', kIcon); }
    cap('3 SAILORS. CALM NIGHT.', win(t, 0.3, 2.35), cy + 40); cap('THE WATER MOVED.', win(t, 2.45, 4.5), cy + 40);
    cap('RUN.', win(t, 5.05, 6.6), cy + 50, RED, 96);
    cap('ONE HID IN THE HOLD.', win(t, 7.3, 9.6), cy + 50); cap('ONE WAS GRABBED.', win(t, 10.0, 11.7), cy + 50);
    cap('CLIMB.', win(t, 11.8, 12.5), cy + 50, RED, 64); cap('THE CABLE.', win(t, 12.6, 15.0), cy + 50);
    cap('CUT THE SAIL.', win(t, 16.6, 19.3), cy + 50, RED, 60); cap('JUMP.', win(t, 21.1, 22.2), cy + 50);
    cap('THE OTHER SHIP.', win(t, 23.4, 26.2), cy + 50, RED, 58);
    cap('THE SHIP TILTED.', win(t, 26.6, 28.4), cy + 50, '#fff', 56); cap('THE ROPE. TOO FAR.', win(t, 28.6, 30.6), cy + 50); cap('WAIT FOR IT.', win(t, 30.8, 32.75), cy + 50, RED, 62);
    cap('THE SEA TOOK THE SHIP.', win(t, 37.4, 39.5), cy + 50, '#fff', 46); cap('NOT HIM.', win(t, 38.0, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.3 * pulse(t, TSW[3], 0.25));
};
