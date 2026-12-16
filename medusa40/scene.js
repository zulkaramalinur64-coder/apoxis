// ================= MEDUSA — 15 run through the ruins, whoever looks back turns to stone. FOCUS never looks. =================
const MONSTER = 'MEDUSA', WIN_LABEL = 'FOCUS SURVIVED';
renderer.toneMappingExposure = 1.25; BLOOM = 0.5;
// ---------- sky / ground ----------
const skyT = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1a22'); gr.addColorStop(0.35, '#1f4a48'); gr.addColorStop(0.55, '#6a8a5a'); gr.addColorStop(0.66, '#e0a858'); gr.addColorStop(0.75, '#f4c070'); gr.addColorStop(1, '#3a3020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * 0.5, h * 0.66, 0, w * 0.5, h * 0.66, 160); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(0.15, 'rgba(255,220,150,.8)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.12 + Math.random() * 0.12; g.fillStyle = i % 2 ? '#2a4a40' : '#c89860'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.25 + Math.random() * 0.35), 60 + Math.random() * 50, 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
scene.background = skyT; scene.fog = new THREE.FogExp2(0x6a7a58, 0.018);
const slabT = TX(512, 512, (g, w, h) => { g.fillStyle = '#b8ab92'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const ox = (y % 2) * 64; g.fillStyle = `hsl(40,${12 + Math.random() * 8}%,${58 + Math.random() * 14}%)`; g.fillRect(x * 128 + ox + 3, y * 64 + 3, 122, 58); } speck(g, w, h, 9000, 0.2); cracks(g, w, h, 30, 'rgba(60,50,40,.5)'); }, [60, 2]);
const dirtT = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a5a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.fillStyle = `hsl(${60 + Math.random() * 30},${20 + Math.random() * 20}%,${20 + Math.random() * 20}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 3 + Math.random() * 5); } }, [80, 20]);
const marbleT = TX(256, 256, (g, w, h) => { g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,110,100,.35)'; for (let i = 0; i < 14; i++) { g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (Math.random() - 0.5) * 20; y += 10; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(90,80,70,.18)'; g.fillRect(i * 11, 0, 3, h); } });
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 160), std(0xffffff, 0.95, 0, { map: dirtT })); gr.rotation.x = -Math.PI / 2; gr.position.set(120, 0, 0); gr.receiveShadow = true; scene.add(gr);
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(600, 7), std(0xffffff, 0.85, 0, { map: slabT })); rd.rotation.x = -Math.PI / 2; rd.position.set(120, 0.01, 0); rd.receiveShadow = true; scene.add(rd); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xc8e0c0, 0x3a3420, 1.1); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffd8a0, 3.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 0.5, far: 80 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0x9ad0c0, 0.9); fill.position.set(30, 10, 20); scene.add(fill);
// ---------- ruins ----------
const marM = std(0xffffff, 0.7, 0, { map: marbleT }), marD = std(0xcfc6b4, 0.8, 0, { flatShading: true }), oliveM = std(0x6a7a4a, 0.9, 0, { flatShading: true }), barkM = std(0x4a3a2a, 0.95, 0, { flatShading: true });
{ const colL = [], capL = [], brk = [];
  for (let i = 0; i < 70; i++) for (const sd of [-1, 1]) { const x = -70 + i * 5 + (sd > 0 ? 2.5 : 0), z = sd * (4.6 + R(i * 3 + sd) * 0.6); if (Math.abs(x - 163) < 11 && sd > 0) continue; const broken = R(i * 7 + sd + 2) < 0.35; const h = broken ? 1 + R(i + sd * 9) * 2 : 4.4;
    colL.push([x, h / 2, z, 0, 0, 0, 1, h / 4.4]); if (!broken) capL.push([x, h + 0.12, z]); else brk.push([x + 0.8, 0.25, z + sd * 0.6, R(i) * 3, 1.3, 0.3, 1]); }
  instance(new THREE.CylinderGeometry(0.32, 0.36, 4.4, 14), marM, colL, true); instance(new THREE.BoxGeometry(0.95, 0.24, 0.95), marD, capL, true); instance(new THREE.CylinderGeometry(0.32, 0.34, 1.4, 12), marM, brk, true);
  // lintels on some pairs
  const lin = []; for (let i = 0; i < 70; i += 3) if (Math.abs(-70 + i * 5 - 163) > 14) lin.push([-70 + i * 5 + 1.25, 4.62, -4.9, 0, 0, 0, 1]); instance(new THREE.BoxGeometry(6.2, 0.36, 1.0), marD, lin, true);
  // olive trees + far cypresses + hills
  const tr = [], cn = [], cy = []; for (let i = 0; i < 90; i++) { const x = -70 + i * 3.6 + R(i + 300) * 3, sd = R(i + 301) > 0.5 ? 1 : -1, z = sd * (9 + R(i + 302) * 14), s = 0.8 + R(i + 303) * 0.7; if (sd > 0 && Math.abs(x - 163) < 14 && z < 20) continue; tr.push([x, 0.9 * s, z, 0, 0, 0, s]); cn.push([x, 2.2 * s, z, R(i) * 3, 0, 0, s * 1.3, 0.75]);
    if (i % 2) cy.push([x + 1.5, 3 * s, -sd * (12 + R(i + 9) * 12), 0, 0, 0, s * 1.2]); }
  instance(new THREE.CylinderGeometry(0.12, 0.2, 1.8, 6), barkM, tr, true); instance(new THREE.IcosahedronGeometry(1.1, 0), oliveM, cn, true); instance(new THREE.ConeGeometry(0.6, 6, 7), std(0x23402a, 0.9, 0, { flatShading: true }), cy, true);
  const hl = []; for (let i = 0; i < 30; i++) hl.push([-90 + i * 14, 0, (i % 2 ? -1 : 1) * (60 + R(i + 50) * 20), 0, 0, 0, 1, 10 + R(i + 51) * 12, 22 + R(i + 52) * 10, 14]); instance(new THREE.IcosahedronGeometry(1, 1), std(0x2a3a2c, 1, 0, { flatShading: true }), hl);
  // far temple behind (in -x) on the horizon
  const T0 = -48; for (let k = 0; k < 8; k++) at(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 9, 12), marM), T0, 4.5, -7 + k * 2); bx(2.4, 1, 17, marD, T0, 9.4, 0); const rf = at(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.2, 17, 3), marD), T0, 11, 0); rf.rotation.x = Math.PI / 2; rf.scale.set(1, 1, 0.55); }
// ---------- old statues (earlier victims) ----------
const stoneM = std(0x9c978a, 0.9, 0, { flatShading: true });
const OLDPOSE = [LOOKB(0), POINTP(0), ARMSUP(0), BEATCHEST(0), SITG(0), FLEXD(0), PANICP(0.3), KNEEL];
for (let i = 0; i < 22; i++) { const g = makeGiant({ s: 1.0 + R(i + 80) * 0.15, mat: stoneM, torsoR: 0.08, legR: 0.055, armR: 0.045, head: hg => blob(hg, 0.15, 0.16, 0.15, 0, 0, 0, stoneM) }); const sd = i % 2 ? 1 : -1;
  const x = -40 + i * 11 + R(i + 81) * 4, z = sd * (3.0 + R(i + 82) * 1.2); if (sd > 0 && Math.abs(x - 163) < 11) { g.root.visible = false; continue; } applyPose(g, OLDPOSE[i % OLDPOSE.length]); standAt(g, [x, 0.42, z], [Math.cos(R(i + 83) * 6), 0, Math.sin(R(i + 83) * 6)]); bx(0.7, 0.42, 0.7, marD, x, 0.21, z); }
// ---------- MEDUSA ----------
const skinM = std(0x6a9a5c, 0.55, 0, { flatShading: true }), hairM = std(0x2e5a26, 0.6, 0, { flatShading: true }), tailM = std(0x4e7a3e, 0.5, 0.1, { flatShading: true }), bellyM = std(0xc8c070, 0.6, 0, { flatShading: true }), goldM = std(0xd8a838, 0.35, 0.8);
const eyeM = std(0x40ff60, 0.3, 0, { emissive: 0x60ff60, emissiveIntensity: 4 });
const SNAKES = [];
const MED = makeGiant({ s: 3.1, mat: skinM, torsoR: 0.11, chestX: 0.95, chestZ: 1.25, armR: 0.05, matB: skinM, head: (hg) => {
  blob(hg, 0.16, 0.175, 0.15, 0.01, -0.01, 0, skinM); blob(hg, 0.07, 0.04, 0.12, 0.12, 0.06, 0, skinM);   // brow
  for (const z of [-0.06, 0.06]) blob(hg, 0.032, 0.022, 0.03, 0.15, 0.02, z, eyeM);
  blob(hg, 0.04, 0.02, 0.06, 0.15, -0.08, 0, std(0x3a1a1a, 0.5));   // mouth
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = 0.3 + 0.9 * R(i + 5); const base = [0.13 * Math.cos(a) * Math.sin(b) - 0.03, 0.13 * Math.cos(b) + 0.03, 0.13 * Math.sin(a) * Math.sin(b)];
    const ch = makeChain(7, hairM, hg); const hd = blob(hg, 0.03, 0.022, 0.024, 0, 0, 0, hairM); for (const z of [-0.012, 0.012]) blob(hd, 0.25, 0.25, 0.25, 0.6, 0.4, z / 0.03, std(0xff3020, 0.4, 0, { emissive: 0xff2010, emissiveIntensity: 2 }));
    SNAKES.push({ ch, hd, base, a, ph: R(i + 40) * 6, len: 0.22 + 0.1 * R(i + 41) }); } } });
for (const sd of ['L', 'R']) MED.legs[sd].hip.visible = false;
{ const band = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 16), goldM); band.rotation.x = Math.PI / 2; band.position.y = 0.33; band.scale.z = 1.25; MED.spine.add(band); band.castShadow = true;
  for (const sd of ['L', 'R']) { const br = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12), goldM); br.rotation.x = Math.PI / 2; br.position.y = -0.12; MED.arms[sd].el.add(br); } }
const TAIL = makeChain(44, tailM); const TAILB = makeChain(20, bellyM);
const MG = t => t < 5 ? lerp(17, 8.8, ease(prog(t, 0, 5))) : t < 30.6 ? 8.8 + 0.9 * Math.sin(t * 0.9) : lerp(8.8 + 0.9 * Math.sin(30.6 * 0.9), 3.6, ease(prog(t, 30.6, 32.78)));
const TFIN = 33, TREF = 33.95, TSTONE = 34.15;
const MX = t => t < TFIN ? CX(t) - MG(t) : CX(TFIN) - MG(TFIN) + 0.9 * easeOut(prog(t, TFIN, TREF));
let medEye = [new THREE.Vector3(), new THREE.Vector3()];
function poseMedusa(t) { const x = MX(t), st = prog(t, TSTONE, TSTONE + 1.1); const tm = t > TSTONE ? TSTONE + 0.15 * easeOut(prog(t, TSTONE, TSTONE + 0.6)) : t;   // she freezes
  const rear = ease(prog(t, 32.2, TFIN + 0.4)); const reach = 0.5 + 0.5 * Math.sin(tm * 2.1);
  const p = { lean: 0.25 - 0.35 * rear + 0.06 * Math.sin(tm * 3), head: -0.15 - 0.1 * rear, py: 0, L: [0, 0, 0], R: [0, 0, 0],
    aL: [lerp(0.9, 1.6, reach) + 0.6 * rear, 0.5 + 0.3 * rear, 0.6, 0], aR: [lerp(1.4, 0.8, reach) + 0.7 * rear, 0.5 + 0.3 * rear, 0.5, 0] };
  applyPose(MED, p); const y = 0.55 + 0.12 * Math.sin(tm * 3.2) + 0.5 * rear; const zz = 0.35 * Math.sin(tm * 1.3);
  orient(MED, [1, 0, 0.12 * Math.cos(tm * 1.3)]); MED.root.position.set(x, y, zz); MED.root.updateMatrixWorld(true);
  const pel = new THREE.Vector3(); MED.pelvis.getWorldPosition(pel);
  setChain(TAIL, u => { const dd = u * 7.5; const yy = lerp(pel.y - 0.15, 0.32, ease(clamp(u / 0.32))); return [pel.x - 0.25 - dd, yy, pel.z + 0.75 * Math.sin(u * 7 - tm * 6) * clamp(u * 2.5)]; }, u => lerp(0.46, 0.06, Math.pow(u, 0.9)) * (u < 0.05 ? 1.05 : 1));
  setChain(TAILB, u => { const dd = u * 2.6; const yy = lerp(pel.y - 0.35, 0.35, ease(clamp(u / 0.9))); return [pel.x + 0.12 - dd, yy, pel.z + 0.75 * Math.sin(u * 2.6 / 7.5 * 7 - tm * 6) * clamp(u * 2.6 / 7.5 * 2.5)]; }, u => lerp(0.36, 0.3, u));
  for (const s of SNAKES) { const pts = []; for (let k = 0; k < 8; k++) { const u = k / 7; const w = (1 - st) * Math.sin(tm * 7 + s.ph + u * 4) * 0.06 * u; pts.push([s.base[0] - u * s.len * 0.6 + w, s.base[1] + u * s.len * (0.6 + 0.4 * Math.cos(s.a)) * 0.9, s.base[2] * (1 + u * 1.4) + w]); }
    s.ch.L.forEach((m, k) => { m.position.set(...pts[k]); m.scale.setScalar(lerp(0.028, 0.016, k / 7)); }); s.hd.position.set(...pts[7]); s.hd.lookAt(MED.headG.localToWorld(new THREE.Vector3(pts[7][0] + 1, pts[7][1] + 0.3, pts[7][2] * 2))); }
  // stone
  const sc = new THREE.Color(0x9c978a); skinM.color.setHex(0x6a9a5c).lerp(sc, st); hairM.color.setHex(0x2e5a26).lerp(sc, st); tailM.color.setHex(0x4e7a3e).lerp(sc, st); bellyM.color.setHex(0xc8c070).lerp(sc, st); goldM.color.setHex(0xd8a838).lerp(sc, st); goldM.metalness = 0.8 * (1 - st);
  eyeM.emissiveIntensity = 4 * (1 - st) + 6 * pulse(t, TREF, 0.3) * (1 - st);
  MED.headG.localToWorld(medEye[0].set(0.15, 0.02, -0.06)); MED.headG.localToWorld(medEye[1].set(0.15, 0.02, 0.06)); }
const eyeC = () => medEye[0].clone().add(medEye[1]).multiplyScalar(0.5);
const headW = c => { c.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.17, 0); c.neck.localToWorld(v); return v; };
// ---------- victims ----------
const STONE_POSE_OK = true;
const stoneAct = (pose, o2 = {}) => (c, d, o, t, i) => { const lead = o.lead ?? 0.6, da = d + lead; const tt = Math.min(t, o.te);
  let x = brakeX(o, Math.min(d, 0), o2.dec || 0.5); if (o2.dx) x += o2.dx(Math.min(d, 0), da);
  const u = ease(prog(d, -0.42, -0.42 + (o2.turnT ?? 0.4))); const p1 = typeof pose === 'function' ? pose(tt, d) : pose; const turn = o2.turn ?? 1;
  const fw = [Math.cos(Math.PI * u * turn), 0, -Math.sin(Math.PI * u * turn) * 0.45 * (o.s0.z > 0 ? -1 : 1)];
  runAt(c, x, o.s0.z, mixPose(runPose(runPh(i, tt), 0.6), p1, u), fw);
  if (o2.prop) c.prop = o2.prop; if (o2.phone) c.phoneOn = true; if (o2.flash) c.flash = o2.flash(d);
  const s = prog(d, 0, 0.5); c.stone = s; if (s > 0) { c.bodyCol = mixHex('#f6f7fa', '#9c978a', s); c.shadeCol = mixHex('#d8dce3', '#7a7468', s); c.glowCol = 'rgba(0,0,0,0)'; }
  if (d > -0.3 && d < 0.45) { const e = eyeC(), h = headW(c); fx.push(['ray', e.x, e.y, e.z, h.x, h.y, h.z, win(d, -0.3, 0.45, 0.1), '140,255,140', 0.04]); }
  if (d > 0 && d < 1.2) fx.push(['debris', x, 1.0, o.s0.z, o.te, 10, 0.25, ['#9c978a', '#7a7468', '#bab4a6']]);
  if (o2.say) say(c, o2.say, win(da, o2.sayA ?? 0.15, lead + 0.05, 0.12));
  c.alpha = 1 - prog(t, o.te + 5.5, o.te + 6); if (t > o.te + 6) c.root.visible = false; };
const COVER = t => ({ lean: 0.05, head: 0.1, L: [0.15, -0.1, 0.14], R: [-0.1, 0, 0.14], aL: [0.4, 0.5, 2.45, 0], aR: [0.4, 0.5, 2.45 - 0.35 * Math.max(0, Math.sin(t * 6)), 0] });
const HIPS = t => ({ lean: -0.05, head: 0.25, L: [0.1, -0.05, 0.16], R: [-0.08, 0, 0.16], aL: [0.3, 0.9, 2.0, 0], aR: [0.3, 0.9, 2.0, 0] });
const TIPTOE = t => ({ lean: -0.1, head: -0.35, py: 0.04 * Math.abs(Math.sin(t * 9)), L: [0.05, -0.05, 0.1], R: [-0.05, 0, 0.1], aL: [0.3, 0.3, 0.4, 0], aR: [2.2, 0.3, 0.2, 0] });
const PEEK = t => ({ lean: 0.4, head: 0.2, py: -0.08, L: [0.9, -1.3, 0.15], R: [0.3, -0.6, 0.15], aL: [0.6, 0.3, 0.6, 0], aR: [0.5, 0.4, 0.6, 0] });
const TALK = t => ({ lean: 0, head: 0.1 * Math.sin(t * 7), L: [0.1, -0.05, 0.14], R: [-0.08, 0, 0.14], aL: [0.9 + 0.3 * Math.sin(t * 8), 0.3, 1.2, 0], aR: [0.7 + 0.4 * Math.sin(t * 9 + 1), 0.4, 1.4, 0] });
const FILM = t => ({ lean: 0.02, head: -0.1, L: [0.15, -0.1, 0.16], R: [-0.1, 0, 0.16], aL: [0.3, 0.3, 0.4, 0], aR: [1.45, 0.15, 0.25, 0] });
const CHARGE = t => ({ lean: 0.3, head: -0.2, L: [0.7, -0.6, 0.15], R: [-0.4, -0.2, 0.15], aL: [0.8, 0.4, 0.6, 0], aR: [0.2, 2.9, 0.2, 0.2] });
const CAST = [
  { name: 'CURIOUS', reason: 'LOOKED BACK.', act: stoneAct(LOOKB, { say: "WHAT'S BEHIND US?" }), lead: 0.9 },
  { name: 'PHONE', reason: 'STOPPED TO FILM HER.', act: stoneAct(FILM, { phone: true, say: 'THIS GOES VIRAL!' }), lead: 0.9 },
  { name: 'EGO', reason: 'WANTED TO FACE HER.', acc: 'glasses', act: stoneAct(BEATCHEST, { say: 'I FEAR NOTHING!' }), lead: 0.9, bulk: 0.2 },
  { name: 'FLIRT', reason: 'SAID "HEY, GORGEOUS."', act: stoneAct(POINTP, { say: 'HEY, GORGEOUS!' }), lead: 0.9 },
  { name: 'LAZY', reason: 'SAT DOWN TO REST.', acc: 'cap', act: stoneAct(SITG, { say: '5 MINUTES...', turnT: 0.5 }), lead: 1.0 },
  { name: 'HERO', reason: 'TRIED TO FIGHT HER.', prop: 'sword', act: stoneAct(CHARGE, { say: 'FOR GLORY!', dx: (d, da) => -4.5 * clamp(da - 0.35, 0, 0.6) }), lead: 0.95, bulk: 0.25 },
  { name: 'DOUBT', reason: 'CHECKED IF SHE WAS REAL.', act: stoneAct(HIPS, { say: 'IS SHE EVEN REAL?' }), lead: 0.9 },
  { name: 'NOSY', reason: 'PEEKED THROUGH HIS FINGERS.', act: stoneAct(COVER, { say: 'JUST A PEEK...' }), lead: 0.95 },
  { name: 'PANIC', reason: 'FROZE AND STARED.', act: stoneAct(PANICP, { say: 'AAAAAH!', turnT: 0.25 }), lead: 0.7 },
  { name: 'FOMO', reason: "DIDN'T WANT TO MISS IT.", act: stoneAct(TIPTOE, { say: 'WAIT, WHAT HAPPENED?' }), lead: 0.95 },
  { name: 'COPYCAT', reason: 'LOOKED BECAUSE OTHERS DID.', act: stoneAct(LOOKB, { say: 'EVERYONE LOOKED...' }), lead: 0.9, acc: 'hair' },
  { name: 'GAMBLER', reason: '"ONE QUICK LOOK WON\'T HURT."', act: stoneAct(PEEK, { say: 'ONE QUICK LOOK!', turn: 0.75 }), lead: 0.9, acc: 'hat' },
  { name: 'GOSSIP', reason: 'STOPPED TO TALK ABOUT HER.', act: stoneAct(TALK, { say: 'DID YOU SEE HER HAIR?' }), lead: 1.0 },
  { name: 'IMPATIENT', reason: 'CHECKED IF HE WAS SAFE.', act: stoneAct(OPEN_C, { say: 'AM I SAFE YET?' }), lead: 1.0 },
  { name: 'FOCUS', prop: 'shield' },
];
CAST.forEach((o, i) => { if (i < 14) { o.sz = i % 2 ? 0.75 : -0.75; o.sx = 2.3; o.bk = 0.35; } });
initCrowd();
// ---------- winner ----------
const WI = 14, WC = () => CAST[WI].c;
const RAISE = u => ({ lean: 0.2, head: -0.1, aL: [lerp(0.3, -2.55, u), lerp(0.3, 0.15, u), lerp(0.4, 0.5, u), 0] });
const TW = t => t < TFIN ? t : t < 35.3 ? TFIN + 0.12 * (t - TFIN) : TFIN + 0.12 * (35.3 - TFIN) + (t - 35.3);   // slow-mo 33..35.3
function winnerPos(t) { const s = slot(WI, Math.min(t, TFIN)); if (t < TFIN) return [s.x, s.z]; const tw = TW(t); return [s.x + VC * (tw - TFIN) * (t > 35.3 ? lerp(1, 1.25, prog(t, 35.3, 36)) : 1), lerp(s.z, 0, ease(prog(t, 35.3, 36.5)))]; }
function poseWinner(t) { const c = WC(); const [x, z] = winnerPos(t); const tw = TW(t); let p = runPose((x) * Math.PI / 1.15, 1, t > 27 && t < TFIN ? prog(t, 27, 32) * 0.6 : 0);
  if (t > 32.3 && t < 35.6) { const u = ease(prog(t, 32.6, 33.5)) * (1 - ease(prog(t, 35.0, 35.6))); p.aL = RAISE(u).aL; }
  runAt(c, x, z, p, [1, 0, 0]); c.prop = 'shield';
  if (t > D2) { c.glowCol = 'rgba(255,55,70,0.75)'; c.glowK = lerp(0.3, 0.7, prog(t, D2, D2 + 0.4)); c.acc = 'hero'; if (!CLEAN) { c.tag = 'FOCUS'; c.tagCol = RED; c.tagA = win(t, 33.2, 39.2, 0.3); } }
  if (t < 4.85 && !CLEAN) { c.tag = 'FOCUS'; c.tagA = win(t, 0.5 + 14 * 0.07, 4.85, 0.2) * 0.95; }
  say(c, 'EYES FORWARD.', win(t, 16.0, 17.4, 0.15)); say(c, "DON'T LOOK BACK.", win(t, 31.0, 32.7, 0.15));
  return [x, z]; }
// ---------- cameras ----------
function camFor(t) {
  if (t < TFIN) { const base = chaseCam(t, { back: 7.4, h: 2.7, look: 5.5, ly: 2.2, fov: 56, side: 0.3 });
    if (t < 4.9) { const u = ease(prog(t, 0, 4.9)); return mixCam({ cp: [CX(t) + 5.5, 1.3, 1.5], look: [CX(t) - 3, 1.6, 0], fov: 60 }, base, u); }
    if (t > 30.3) { const [x, z] = winnerPos(t); const u = ease(prog(t, 30.3, 31.3)); return mixCam(base, { cp: [x + 4.8, 1.9, z + 0.8], look: [x - 3.5, 2.3, z * 0.5], fov: 52 }, u); }
    return base; }
  const [x, z] = winnerPos(t); const mx = MX(t);
  if (t < 35.3) { const ex = eyeC().x - 0.8; const cx = (x + ex) / 2, dist = clamp((x - ex + 1.6) / 0.476, 7, 20); return { cp: [cx + 0.2 * (t - TFIN), 2.6, dist - 0.4 * (t - TFIN)], look: [cx, 2.4, 0], fov: 46 }; }
  const u = ease(prog(t, 35.3, 36.3)); return mixCam({ cp: [x + 5.2, 1.7, z + 1.2], look: [x - 4, 2.0, z], fov: 54 }, { cp: [x + 4.4 + 0.4 * (t - 36), 1.5, z + 0.5], look: [x - 5, 2.3, z - 0.2], fov: 50 }, u);
}
function WORLD(t) { poseMedusa(t); const [wx, wz] = poseWinner(t); const cam = camFor(t);
  key.position.set(CX(t) - 30, 14, -8); key.target.position.set(CX(t) - 3, 0, 0);
  // reflection: gaze hits the shield, bounces back into her eyes
  if (t > TFIN + 0.3 && t < TSTONE + 1.3) { const c = WC(); c.root.updateMatrixWorld(true); const sh = new THREE.Vector3(); c.arms.L.hand.getWorldPosition(sh); const e = eyeC();
    fx.push(['ray', e.x, e.y, e.z, sh.x, sh.y, sh.z, win(t, TFIN + 0.35, TSTONE + 1.3, 0.12), '140,255,140', 0.05]);
    if (t > TREF) fx.push(['ray', sh.x, sh.y, sh.z, e.x, e.y + 0.02, e.z, win(t, TREF, TSTONE + 1.3, 0.08), '255,255,230', 0.07]);
    fx.push(['glow', sh.x, sh.y, sh.z, 0.9, 'rgba(220,255,230,.9)', win(t, TFIN + 0.35, TSTONE + 1.3, 0.12)]); }
  if (t > TSTONE && t < TSTONE + 1.6) fx.push(['debris', MX(t), 3.0, 0.2, TSTONE, 30, 0.6, ['#9c978a', '#7a7468', '#bab4a6']]);
  if (t > 5.2 && t < TFIN) fx.push(['dust', MX(t) - 1, 0, 0, Math.floor(t * 3) / 3, 0.7, '160,150,120']);
  fx.push(['motes', '#e8ffd0', '#fff0c0', 26, -12]);
  if ((t > D1 && t < 6.5) || (t > 35.4 && t < 37)) fx.push(['speed', 0.35]);
  return cam; }
SHAKE = t => 0.05 * pulse(t, TSTONE, 0.35);
window.FLASH = t => 0.5 * pulse(t, TREF, 0.2);
window.CAPS = [[30.85, 32.75, "SHE'S RIGHT BEHIND HIM.", RED, 54], [33.3, 35.25, 'HE NEVER LOOKED BACK.', '#fff', 54], [34.3, 35.25, 'SHE SAW HERSELF.', RED, 60, 80],
  [35.5, 39.3, 'FOCUS SURVIVED.', '#fff', 54], [36.3, 39.3, "DON'T LOOK BACK.", RED, 72, 85]];
