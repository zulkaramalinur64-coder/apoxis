// ================= THE OTHER ROAD — everyone takes SAFE, two turn to RISK. SAFE is a circle. 40 s =================
renderer.toneMappingExposure = 1.2; const BLOOMK = 0.55;

const RR = 70, CC = [0, 0, -RR];                      // SAFE road = huge ring
const pR = s => [RR * Math.sin(s / RR), 0, -RR + RR * Math.cos(s / RR)];
const tR = s => [Math.cos(s / RR), 0, -Math.sin(s / RR)];
const nR = s => [Math.sin(s / RR), 0, Math.cos(s / RR)];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const VW = 1.6, SF = 10, TF = SF / VW;                // fork at s=10, reached at t=6.25
const F0 = add(pR(SF), nR(SF), 2.0);                   // start of RISK path (outer side of SAFE)
const DR = nrm(add(tR(SF), nR(SF), 0.9)), PP = [-DR[2], 0, DR[0]];   // RISK direction + its perpendicular
const RTOP = 27, HT = add(F0, DR, RTOP + 6);           // hill top
const hillY = (x, z) => { const dx = x - HT[0], dz = z - HT[2]; return Math.max(0, 11.5 * Math.exp(-(dx * dx + dz * dz) / (2 * 12.5 * 12.5)) - 0.9); };
const pathP = r => { const w = 1.6 * Math.sin(r * 0.22) * Math.min(1, r / 6); const p = add(add(F0, DR, r), PP, w); return [p[0], hillY(p[0], p[2]), p[2]]; };
const pathDir = r => { const a = pathP(r), b = pathP(r + 0.5); return nrm([b[0] - a[0], 0, b[2] - a[2]]); };
// ---------- sky ----------
const skyN = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05060c'); gr.addColorStop(0.45, '#12182a'); gr.addColorStop(0.62, '#3a3048'); gr.addColorStop(0.7, '#7a4a48'); gr.addColorStop(1, '#141018'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`; g.fillRect(Math.random() * w, Math.random() * h * 0.5, 1, 1); } });
const skyS = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#07080a'); gr.addColorStop(0.5, '#1a1e24'); gr.addColorStop(0.68, '#30343a'); gr.addColorStop(1, '#0c0d10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25; g.fillStyle = i % 2 ? '#2a2e36' : '#0a0b0e'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.45), 50 + Math.random() * 60, 10 + Math.random() * 10, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
const skyD = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a5a'); gr.addColorStop(0.4, '#7a7a9a'); gr.addColorStop(0.58, '#f0a070'); gr.addColorStop(0.66, '#ffd890'); gr.addColorStop(0.72, '#ffb060'); gr.addColorStop(1, '#3a2a28'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { g.globalAlpha = 0.25; g.fillStyle = i % 2 ? '#ffe0b0' : '#b06a6a'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.25 + Math.random() * 0.3), 60 + Math.random() * 60, 8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
scene.background = skyN; scene.fog = new THREE.FogExp2(0x1a1824, 0.012);
// ---------- ground, ring road, hill ----------
const grassT = TX(512, 512, (g, w, h) => { g.fillStyle = '#2a3226'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${80 + Math.random() * 40},${14 + Math.random() * 16}%,${12 + Math.random() * 14}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 3 + Math.random() * 5); } }, [90, 90]);
const asphT = TX(1024, 256, (g, w, h) => { g.fillStyle = '#5a5c62'; g.fillRect(0, 0, w, h); speck(g, w, h, 30000, 0.25); g.fillStyle = '#e8e2c8'; g.fillRect(0, 8, w, 8); g.fillRect(0, h - 16, w, 8); for (let x = 0; x < w; x += 128) g.fillRect(x, h / 2 - 4, 64, 8); cracks(g, w, h, 6, 'rgba(30,30,30,.4)'); }, [180, 1]);
const dirtT = TX(512, 512, (g, w, h) => { g.fillStyle = '#4a3c30'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.fillStyle = `hsl(${20 + Math.random() * 20},${16 + Math.random() * 14}%,${14 + Math.random() * 18}%)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } cracks(g, w, h, 30, 'rgba(10,6,4,.5)'); }, [8, 8]);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), std(0xffffff, 0.95, 0, { map: grassT })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -0.02, -RR); gr.receiveShadow = true; scene.add(gr);
  const ring = new THREE.Mesh(new THREE.RingGeometry(RR - 3.6, RR + 3.6, 400, 1), std(0xffffff, 0.8, 0, { map: asphT, side: THREE.DoubleSide }));
  { const uv = ring.geometry.attributes.uv, pos = ring.geometry.attributes.position; for (let i = 0; i < uv.count; i++) { const x = pos.getX(i), y = pos.getY(i); const a = Math.atan2(y, x), r = Math.hypot(x, y); uv.setXY(i, (a / (2 * Math.PI) + 0.5), (r - (RR - 3.6)) / 7.2); } }
  ring.rotation.x = -Math.PI / 2; ring.position.set(CC[0], 0.01, CC[2]); ring.receiveShadow = true; scene.add(ring);
  const hg = new THREE.PlaneGeometry(90, 90, 90, 90); hg.rotateX(-Math.PI / 2); const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const x = hp.getX(i) + HT[0], z = hp.getZ(i) + HT[2]; const y = hillY(x, z); hp.setY(i, y > 0.0 ? y + (rnd(i) - 0.5) * 0.35 * Math.min(1, y) : -0.6); }
  hg.computeVertexNormals(); const hill = new THREE.Mesh(hg, std(0xffffff, 0.95, 0, { map: dirtT, flatShading: true })); hill.position.set(HT[0], 0, HT[2]); hill.receiveShadow = true; hill.castShadow = true; scene.add(hill); }
// rocks + dead trees along RISK path
const rockM = std(0x5a4e44, 0.95, 0, { flatShading: true }), barkM = std(0x2a201a, 0.95, 0, { flatShading: true });
for (let i = 0; i < 70; i++) { const r = 1 + i * 0.42, sd = i % 2 ? 1 : -1; const p = add(pathP(r), PP, sd * (1.6 + 2.5 * rnd(i + 5))); const y = hillY(p[0], p[2]); const s = 0.2 + 0.6 * rnd(i + 9); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), rockM); m.scale.set(s * 1.3, s * 0.8, s); m.position.set(p[0], y + s * 0.3, p[2]); m.rotation.set(rnd(i), rnd(i + 1) * 3, 0); m.castShadow = true; scene.add(m); }
for (let i = 0; i < 12; i++) { const r = 3 + i * 2.2, sd = i % 2 ? 1 : -1; const p = add(pathP(r), PP, sd * (3 + 3 * rnd(i + 30))); const y = hillY(p[0], p[2]); const h = 2.5 + 2 * rnd(i + 3); cylBetween([p[0], y, p[2]], [p[0] + 0.2, y + h, p[2]], 0.12, 0.05, barkM);
  for (let k = 0; k < 3; k++) { const a = rnd(i * 7 + k) * 6.28, yy = y + h * (0.55 + 0.15 * k); cylBetween([p[0] + 0.1, yy, p[2]], [p[0] + Math.cos(a) * 1.0, yy + 0.7, p[2] + Math.sin(a) * 1.0], 0.05, 0.015, barkM); } }
// lamps along SAFE (warm, comfy)
const lampM = std(0x2a2a2e, 0.5, 0.6), bulbM = EM(0xffc870, 3.5);
for (let i = 0; i < 74; i++) { const s = i * 6; const p = add(pR(s), nR(s), -4.4); cylBetween([p[0], 0, p[2]], [p[0], 4.2, p[2]], 0.07, 0.05, lampM); const b = add(p, nR(s), 0.7); cylBetween([p[0], 4.2, p[2]], [b[0], 4.25, b[2]], 0.04, 0.04, lampM); const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), bulbM); m.position.set(b[0], 4.1, b[2]); scene.add(m); }
const lampL = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffc070, 30, 16, 1.6); scene.add(l); return l; });
// signpost at the fork
const signTex = (txt, bg, fg, arrowRight) => canvasTex(512, 128, (g, w, h) => { g.fillStyle = bg; g.beginPath(); if (arrowRight) { g.moveTo(0, 8); g.lineTo(w - 70, 8); g.lineTo(w - 4, h / 2); g.lineTo(w - 70, h - 8); g.lineTo(0, h - 8); } else { g.moveTo(w, 8); g.lineTo(70, 8); g.lineTo(4, h / 2); g.lineTo(70, h - 8); g.lineTo(w, h - 8); } g.fill(); g.font = '900 78px Inter, sans-serif'; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2 + (arrowRight ? -20 : 20), h / 2 + 4); speck(g, w, h, 1500, 0.15); });
const SIGN = add(add(pR(SF + 1.2), nR(SF + 1.2), 3.9), [0, 0, 0]);
{ cylBetween([SIGN[0], 0, SIGN[2]], [SIGN[0], 3.3, SIGN[2]], 0.08, 0.07, std(0x6a5038, 0.9));
  const mk = (tx, y, dir) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), std(0xffffff, 0.7, 0, { map: tx, side: THREE.DoubleSide, transparent: true })); const a = Math.atan2(-dir[2], dir[0]); m.rotation.y = a; m.position.set(SIGN[0] + dir[0] * 0.8, y, SIGN[2] + dir[2] * 0.8); m.castShadow = true; scene.add(m); const b = m.clone(); b.material = std(0xffffff, 0.7, 0, { map: tx.back, transparent: true }); b.rotation.y = a + Math.PI; b.position.addScaledVector(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), -0.01); scene.add(b); m.material.side = THREE.FrontSide; };
  const st = (a, b, c) => { const f = signTex(a, b, c, true); f.back = signTex(a, b, c, false); return f; }; mk(st('SAFE', '#e8e8ea', '#1a1a1e'), 2.95, tR(SF)); mk(st('RISK', '#ff2a3d', '#ffffff'), 2.45, DR); }
// sun (sunrise)
const SUN = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), EM(0xffe2a0, 4)); { const p = add(HT, DR, 160); SUN.position.set(p[0], 6, p[2]); SUN.visible = false; scene.add(SUN); }
// distant crowd (aerial): instanced figures around the whole ring
const NI = 520, ringFig = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.28, 1.0, 3, 6), std(0x8a8e96, 0.8, 0, { emissive: 0x202228 }), NI); ringFig.castShadow = false; scene.add(ringFig);
const ringHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 8, 6), std(0x8a8e96, 0.7), NI); scene.add(ringHead);
const _o = new THREE.Object3D();
function ringCrowd(t, on) { ringFig.visible = ringHead.visible = on; if (!on) return; for (let i = 0; i < NI; i++) { const s = (i / NI) * 2 * Math.PI * RR + VW * t + 2 * rnd(i); const l = (rnd(i + 3) - 0.5) * 6; const p = add(pR(s), nR(s), l); _o.position.set(p[0], 0.8, p[2]); _o.updateMatrix(); ringFig.setMatrixAt(i, _o.matrix); _o.position.y = 1.65; _o.updateMatrix(); ringHead.setMatrixAt(i, _o.matrix); } ringFig.instanceMatrix.needsUpdate = ringHead.instanceMatrix.needsUpdate = true; }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x8a90b0, 0x1a1612, 0.9); scene.add(hemi);
const key = new THREE.DirectionalLight(0xa8b8ff, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 0.5, far: 120 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
// ---------- characters ----------
const YOU = hero; YOU.tag = null; const BRO = makeChar(false); BRO.glowCol = 'rgba(255,255,255,0.35)'; setBulk(BRO, 0.09);
const NC = 150, CROWD = []; for (let i = 0; i < NC; i++) { const c = makeChar(false); setBulk(c, 0.06 + 0.05 * rnd(i + 7)); c.s0 = -30 + 52 * rnd(i * 3 + 1); c.l = -3.0 + 3.8 * rnd(i * 3 + 2); c.v = VW * (0.94 + 0.12 * rnd(i * 3)); c.ph = rnd(i + 99) * 6; CROWD.push(c); }
ALL = [YOU, BRO, ...CROWD];
const LINES = ['ARE YOU CRAZY?', 'THAT\'S RISKY.', 'JUST FOLLOW US.', 'YOU\'LL FAIL.'];
// hero path progress r(t) on RISK
function rOf(t) { const seg = [[8.0, 0], [13.0, 7.0], [15.0, 7.0], [24.0, 18.8], [26.0, 18.8], [30.8, 24.0], [33.4, 24.0], [35.4, 26.6]]; if (t <= seg[0][0]) return 0; for (let i = seg.length - 2; i >= 0; i--) if (t >= seg[i][0]) return lerp(seg[i][1], seg[i + 1][1], prog(t, seg[i][0], seg[i + 1][0])); return 0; }
const walking = t => (t > 8 && t < 13) || (t > 15 && t < 24) || (t > 26 && t < 30.8) || (t > 33.4 && t < 35.4) || t < TF;
const PULLUP = { ...REACH_OUT, lean: 0.35, head: 0.3 };
const KNEELD = t => ({ ...KNEEL, head: 0.45 + 0.05 * Math.sin(t * 2), lean: 0.5 });
function heroPos(c, side, t) { const r = rOf(t); if (t < TF) { const s = Math.min(VW * t, SF); return [add(pR(s), nR(s), 2.0 + side * 0.55), tR(s)]; } if (t < 8.0) { const p = add(F0, PP, side * 0.55); return [p, tR(SF)]; }
  const p = add(pathP(r), PP, side * 0.55); p[1] = hillY(p[0], p[2]); return [p, pathDir(r)]; }
function placeHeroes(t) { for (const [c, side, nm] of [[YOU, -1, 'YOU'], [BRO, 1, 'BRO']]) { const [p, d] = heroPos(c, side, t); let pose = gaitPose(t * 6.2 + (side > 0 ? 1 : 0), false), fw = d; c.tag = nm; c.tagCol = nm === 'YOU' ? RED : '#fff'; c.tagA = t < 33 ? 1 : 1 - prog(t, 36, 36.6);
    if (!walking(t)) pose = STAND;
    if (t > TF && t < 8.0) { fw = nrm(add(tR(SF), PP, side * -0.9)); if (t > 6.9 && t < 7.6) fw = DR; pose = t > 7.0 ? { ...STAND, head: -0.05 } : { ...LOOKBACK, head: 0.0 }; }
    if (t > 19 && t < 30.8 && walking(t)) pose = mixPose(pose, { ...pose, lean: 0.35, head: 0.2 }, 0.7);
    // YOU trips at 13, BRO pulls him up
    if (c === YOU && t >= 13.0 && t < 14.6) { if (t < 14.1) { pelAt(c, [p[0], p[1] + 0.18, p[2]], LIE, [0, -1, 0], d); continue; } pose = mixPose(KNEEL, STAND, prog(t, 14.1, 14.6)); }
    if (c === BRO && t >= 13.3 && t < 14.8) { pose = PULLUP; fw = nrm(add(d, PP, -1.2)); }
    // BRO slips at 24, YOU helps
    if (c === BRO && t >= 24.0 && t < 25.6) { if (t < 24.9) { pelAt(c, [p[0], p[1] + 0.18, p[2]], LIE, [0, 1, 0], [-d[0], 0, -d[2]]); continue; } pose = mixPose(KNEEL, STAND, prog(t, 24.9, 25.6)); }
    if (c === YOU && t >= 24.2 && t < 25.8) { pose = PULLUP; fw = nrm(add(d, PP, 1.2)); }
    if (t >= 30.8 && t < 33.2) pose = KNEELD(t);
    if (t >= 33.2 && t < 33.5) pose = mixPose(KNEEL, STAND, prog(t, 33.2, 33.5));
    if (t >= 35.4) { const u = prog(t, 35.4, 35.9); pose = mixPose(STAND, VICTORY, u); }
    runAt(c, p[0], p[2], pose, fw, p[1]); if (t > 33 && c === YOU) { c.glowK = 0.8; } } }
function placeCrowd(t) { for (const [i, c] of CROWD.entries()) { const s = t >= 36 ? 1.6 * c.s0 + 15 + c.v * (t - 36) : c.s0 + c.v * t; const p = add(pR(s), nR(s), c.l); let pose = gaitPose(s * 3.9 + c.ph, false); pose.head = 0.35; let fw = tR(s);
    if (t > 7.6 && t < 11.5 && i % 9 === 0) { const hp = heroPos(YOU, 0, t)[0]; if (Math.hypot(hp[0] - p[0], hp[2] - p[2]) < 14) { fw = nrm(add(tR(s), nrm([hp[0] - p[0], 0, hp[2] - p[2]]), 0.8)); pose.head = 0; say(c, LINES[(i / 9) % 4], win(t, 8.2 + (i % 4) * 0.4, 10.8 + (i % 4) * 0.3, 0.15)); } }
    runAt(c, p[0], p[2], pose, fw, 0); c.grey = 1; c.glowCol = 'rgba(0,0,0,0)'; } }
// ---------- cameras ----------
const C_ = (cp, look, fov = 50) => ({ cp, look, fov });
function WORLD(t) { const [yp, yd] = heroPos(YOU, 0, t), [bp] = heroPos(BRO, 0, t); const m = [(yp[0] + bp[0]) / 2, (yp[1] + bp[1]) / 2, (yp[2] + bp[2]) / 2]; const up = (p, h) => [p[0], p[1] + h, p[2]];
  if (t < 5.0) { const s = Math.min(VW * t, SF); return C_(up(add(add(m, tR(s), -5.5), nR(s), 1.2), 2.2), up(add(m, tR(s), 7), 1.0), 52); }
  if (t < 8.3) { return C_(up(add(add(F0, tR(SF), 6.0), nR(SF), 0.6), 1.6), up(add(F0, tR(SF), 0.5), 1.4), 50); }
  if (t < 12.6) { const d = pathDir(rOf(t)); return C_(up(add(add(m, d, -5.2), PP, -1.6), 2.3), up(add(m, d, 6), 1.2), 52); }
  if (t < 16.5) { const d = pathDir(rOf(t)); return C_(up(add(add(m, PP, -4.2), d, 3.2), 1.4), up(m, 0.6), 48); }
  if (t < 19.6) { const s = 4 + VW * (t - 16.5); return C_(up(add(pR(s), nR(s), -9), 3.5), up(add(pR(s + 10), nR(s + 10), 1), 0.8), 50); }
  if (t < 24.0) { const d = pathDir(rOf(t)); return C_(up(add(m, d, 4.6), 0.9), up(m, 1.0), 50); }
  if (t < 27.4) { return C_(up(add(add(m, PP, 5.0), pathDir(rOf(t)), 1.0), 1.5), up(m, 0.6), 48); }
  if (t < 30.8) { const u = ease(prog(t, 27.4, 30.6)); return C_(lerp3([m[0] - DR[0] * 8, m[1] + 6, m[2] - DR[2] * 8], [CC[0] + 20, 100, CC[2] + 150], u), lerp3(m, CC, u), 50); }
  if (t < 33.0) { return C_(up(add(add(m, PP, 3.4), pathDir(rOf(t)), 1.5), 1.2), up(m, 0.6), 46); }
  const d = DR; const S9 = C_(up(add(m, d, -5.2), 1.6), up(add(m, d, 10), 2.3), 54);
  if (t < 36.0) return S9; const F0c = C_(up(add(m, d, 5), 3.0), up(add(m, d, -12), -1.5), 54), FN = C_(up(add(m, d, 9), 12), up(add(m, d, -30), -6), 56); return mixCam(F0c, FN, ease(prog(t, 36.0, 39.6))); }
// ---------- weather ----------
const RAIN = t => win(t, 17.2, 33.0, 1.0);
function rainFX(t) { const a = RAIN(t); if (a <= 0) return; octx.save(); octx.strokeStyle = `rgba(200,210,230,${0.35 * a})`; octx.lineWidth = 2; octx.beginPath(); for (let i = 0; i < 260; i++) { const x = (rnd(i) * W * 1.2 + t * 220) % (W * 1.2) - W * 0.1, y = (rnd(i + 500) * H + t * 2400 * (0.8 + 0.4 * rnd(i + 9))) % H; octx.moveTo(x, y); octx.lineTo(x - 14, y + 60); } octx.stroke(); octx.restore(); }
const LIGHTN = [20.2, 25.1, 29.0, 31.6];
const flashL = t => LIGHTN.reduce((s, e) => s + 0.55 * pulse(t, e, 0.12) + 0.25 * pulse(t, e + 0.18, 0.1), 0);
function setEnv(t) { const dawn = t >= 33.0, storm = RAIN(t);
  scene.background = dawn ? skyD : (storm > 0.4 ? skyS : skyN); SUN.visible = dawn;
  if (dawn) { const u = ease(prog(t, 33, 35)); scene.fog.color.setHex(0x8a6a5a); scene.fog.density = 0.006 * lerp(1, 0.35, prog(t, 36, 39)); hemi.color.setHex(0xffd8b0); hemi.groundColor.setHex(0x3a2a20); hemi.intensity = 1.1 + 0.4 * u; key.color.setHex(0xffc890); key.intensity = 2.6 + u; const sp = add(HT, DR, 60); key.position.set(sp[0], 14, sp[2]); }
  else { scene.fog.color.setHex(storm > 0.4 ? 0x14161c : 0x1a1824); scene.fog.density = (0.012 + 0.01 * storm) * (t > 27.4 && t < 30.8 ? lerp(1, 0.12, ease(prog(t, 27.4, 29))) : 1); hemi.color.setHex(0x8a90b0); hemi.groundColor.setHex(0x1a1612); hemi.intensity = (0.8 - 0.3 * storm) * (t > 27.4 && t < 30.8 ? 2.2 : 1) + 3 * flashL(t); key.color.setHex(0xa8b8ff); key.intensity = 1.4 - 0.6 * storm + 6 * flashL(t); }
  const [m] = heroPos(YOU, 0, t); if (!dawn) key.position.set(m[0] - 20, 30, m[2] + 15); key.target.position.set(m[0], m[1], m[2]); key.shadow.camera.updateProjectionMatrix();
  const s0 = Math.round((t < 16.5 ? VW * t : 4 + VW * (t - 16.5)) / 6) * 6; lampL.forEach((l, i) => { const s = s0 + (i - 1) * 6; const b = add(add(pR(s), nR(s), -3.7), [0, 0, 0]); l.position.set(b[0], 3.8, b[2]); l.intensity = 30; }); }
// ---------- UI ----------
const CAPS = [[0.3, 4.8, 'EVERYONE TAKES THE SAFE ROAD.', '#fff'], [5.2, 8.0, 'TWO OF THEM STOPPED.', '#fff'], [8.3, 12.3, 'THEY CHOSE THE OTHER ONE.', RED], [12.6, 16.3, 'IT WAS HARD FROM DAY ONE.', '#fff'],
  [16.6, 19.5, 'THE CROWD STAYED COMFORTABLE.', '#c8ccd4'], [19.8, 23.7, 'NO LIGHTS. NO APPLAUSE.', '#fff'], [24.0, 27.3, 'BUT THEY NEVER LEFT EACH OTHER.', '#fff'], [27.6, 30.6, 'AND THE SAFE ROAD...', '#fff'], [30.0, 32.7, '...WAS A CIRCLE.', RED],
  [33.3, 35.3, 'THE OTHER ROAD LED UP.', '#fff']];
function UI(t) { if (CLEAN) return; topShade(); const cy = TT ? 300 : 230; for (const [a, b, s, col] of CAPS) cap(s, win(t, a, b), cy + (s.startsWith('...WAS') ? 70 : 0), col, s.length > 26 ? 50 : 56);
  const a = prog(t, 35.6, 36.1); if (a > 0) { const sc = lerp(1.3, 1, easeOut(a)); octx.save(); octx.translate(W / 2, cy + 40); octx.scale(sc, sc); text('TAKE THE OTHER ROAD.', 0, 0, 68, 900, RED, 2, a, 'center', REDA(.9)); octx.restore(); } }
SHAKE = t => 0.04 * pulse(t, 13.0, 0.25) + 0.04 * pulse(t, 24.0, 0.25) + 0.03 * LIGHTN.reduce((s, e) => s + pulse(t, e, 0.3), 0);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); setEnv(t); placeHeroes(t); placeCrowd(t); ringCrowd(t, t > 27.4 && t < 31);
  const cam = WORLD(t); render3D(cam, 0.015 + SHAKE(t) + 0.05 * pulse(t, D1, 0.3) + 0.1 * pulse(t, D2, 0.4), BLOOMK);
  drawFx(t); drawChars(t); drawFx2(t); rainFX(t);
  vignette(0.5); lowPoint(t, 30.6, 32.78); UI(t);
  frameEnd(t, 0.3 * pulse(t, D1, 0.25) + 0.8 * pulse(t, D2, 0.4) + 0.6 * flashL(t));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
