// ================= QUIT vs KEEP DIGGING — cross-section. QUIT digs fast and climbs out 30 cm above the gold vein; KEEP digs slow and steady and strikes gold. 22 s =================
const BLOOMK = 0.75, TEND = 22, VEIN_Y = -3.6, Q_STOP = 8.6, Q_THROW = 9.1, Q_UP0 = 9.6, Q_UP1 = 12.0, T_GOLD = 17.3, ZF = 0.6, ZB = -1.0, HW = 0.45;
stageFloor.visible = false; hemi.intensity = 0.75; fillL.intensity = 0.9;
const backFloor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), std(0xffffff, 0.8, 0, { map: stageFloorT })); backFloor.rotation.x = -Math.PI / 2; backFloor.position.set(0, 0, ZB - 10); backFloor.receiveShadow = true; scene.add(backFloor);
lanePools([['W', WX, 0xffd2a0], ['R', RX, 0xd8fbff]]);
for (const k in CONES) CONES[k].visible = false; for (const k in POOLS) POOLS[k].visible = false;
// ---------- earth cross-section ----------
const soilCv = document.createElement('canvas'); soilCv.width = 256; soilCv.height = 256; { const g = soilCv.getContext('2d'); const bands = ['#3a2a1e', '#43301f', '#362619', '#4a3522', '#3d2b1d'];
  for (let y = 0; y < 256; y += 8) { g.fillStyle = bands[(y / 8 + Math.floor(Math.sin(y) * 2)) % 5 | 0] || bands[0]; g.fillRect(0, y, 256, 8 + Math.random() * 6); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${80 + Math.random() * 40},${70 + Math.random() * 30},${0.4 + Math.random() * 0.4})`; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 4, 1 + Math.random() * 3, Math.random() * 3, 0, 7); g.fill(); }
  speck(g, 256, 256, 6000, 0.15); }
function soilMat(w, h, y0, dark = 1) { const t = new THREE.CanvasTexture(soilCv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, h / 1.6); t.offset.y = y0 / 1.6; return std(new THREE.Color(dark, dark, dark), 0.95, 0, { map: t }); }
function earthBox(x0, x1, y0, y1, z0 = ZB, z1 = ZF, dark = 1) { const w = x1 - x0, h = y1 - y0, d = z1 - z0; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), soilMat(w, h, y0, dark)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; scene.add(m); return m; }
const BOT = -7;
earthBox(-8, WX - HW, BOT, 0); earthBox(WX + HW, RX - HW, BOT, 0); earthBox(RX + HW, 8, BOT, 0);
earthBox(WX - HW, WX + HW, BOT, 0, ZB - 0.4, ZB, 0.55); earthBox(RX - HW, RX + HW, BOT, 0, ZB - 0.4, ZB, 0.55);   // back walls of the shafts
// lane columns (top lowers as they dig)
function laneCol(x) { const m = new THREE.Mesh(new THREE.BoxGeometry(2 * HW, 1, ZF - ZB), soilMat(2 * HW, 1, 0)); m.position.set(x, 0, (ZF + ZB) / 2); m.receiveShadow = true; scene.add(m); return m; }
const COLQ = laneCol(WX), COLK = laneCol(RX);
function setCol(m, d) { const top = -d, h = top - BOT; m.scale.y = h; m.position.y = BOT + h / 2; m.material.map.repeat.set(2 * HW / 1.6, h / 1.6); m.material.map.offset.y = BOT / 1.6; }
// the gold vein: one band right across the cross-section
const veinM = std(0xffc040, 0.3, 0.7, { emissive: 0xffa21e, emissiveIntensity: 0.9 }); const veinT = 0.32;
for (const [x0, x1] of [[-8, WX - HW], [WX - HW, WX + HW], [WX + HW, RX - HW], [RX - HW, RX + HW], [RX + HW, 8]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, veinT, 0.06), veinM); m.position.set((x0 + x1) / 2, VEIN_Y - veinT / 2, ZF + 0.03); scene.add(m);
  for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + 0.05 * rnd(i + x0 * 3), 0), veinM); n.position.set(lerp(x0, x1, rnd(i * 7 + x0)), VEIN_Y - veinT * rnd(i * 3 + x0), ZF + 0.05); scene.add(n); } }
// dirt mounds on the surface
const moundM = soilMat(1, 0.5, 0); const MQ = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.5, 18), moundM), MK = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.5, 18), moundM);
MQ.position.set(WX - 1.05, 0, -0.2); MK.position.set(RX + 1.05, 0, -0.2); scene.add(MQ, MK);
// ladder in QUIT's shaft
const woodM = std(0x8a6a44, 0.8); const LADDER3 = new THREE.Group(); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, 4.0, 0.04), woodM); r.position.set(s * 0.2, 0, 0); LADDER3.add(r); }
for (let i = 0; i < 13; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.03), woodM); r.position.set(0, -1.9 + i * 0.31, 0); LADDER3.add(r); } LADDER3.position.set(WX, -1.3, ZB + 0.15); LADDER3.rotation.x = -0.06; scene.add(LADDER3);
const LQ = new THREE.PointLight(0xffd8a0, 2.5, 4, 1.6), LK = new THREE.PointLight(0xd8f4ff, 2.5, 4, 1.6), GOLDL = new THREE.PointLight(0xffb43a, 0, 7, 1.3), HINT = new THREE.PointLight(0xffb43a, 0, 2.2, 1.6); scene.add(LQ, LK, GOLDL, HINT);
// ---------- depths ----------
const dQ = t => t < 0.4 ? 0 : t < Q_STOP ? (VEIN_Y + 0.3) * -1 * Math.pow(prog(t, 0.4, Q_STOP), 0.8) : 3.3;
const dK = t => t < 0.6 ? 0 : 3.6 * prog(t, 0.6, T_GOLD);
// ---------- poses ----------
const PICKSW = (ph, k = 1) => { const s = 0.5 + 0.5 * Math.cos(ph); return { lean: lerp(0.55, -0.15, s) * k, head: lerp(-0.45, -0.2, s), py: -0.05, L: [0.35, -0.4, 0.2], R: [-0.1, -0.15, 0.2], aL: [lerp(0.9, 2.9, s), 0.15, lerp(0.1, 0.6, s), 0], aR: [lerp(0.85, 2.8, s), 0.1, lerp(0.1, 0.7, s), 0] }; };
const LOOKAROUND = t => ({ lean: -0.05, head: -0.35 + 0.15 * Math.sin(t * 3), headSide: 0.2 * Math.sin(t * 2), py: 0, L: [0.05, 0, 0.2], R: [0, 0, 0.2], aL: [0.1, 0.3, 0.2, 0], aR: [0.4, 0.3, 1.9, 0] });
const THROWP = u => ({ lean: lerp(-0.2, 0.3, u), head: -0.1, py: 0, L: [0.2, -0.2, 0.2], R: [-0.2, -0.1, 0.2], aL: [0.4, 0.4, 0.3, 0], aR: [lerp(2.8, 0.6, u), 0.3, lerp(1.2, 0.1, u), 0] });
const VICT = t => ({ lean: -0.08, head: -0.3, py: 0, L: [0.05, 0, 0.2], R: [0.05, 0, 0.2], aL: [0.1, 2.6 + 0.08 * Math.sin(t * 6), 0, 0.15], aR: [0.1, 2.6 + 0.08 * Math.sin(t * 6 + 1), 0, 0.15] });
function placeAll(t) {
  const dq = dQ(t), dk = dK(t); setCol(COLQ, dq); setCol(COLK, dk); MQ.scale.setScalar(0.25 + 0.95 * dq / 3.6); MK.scale.setScalar(0.25 + 0.95 * dk / 3.6);
  LADDER3.visible = t > Q_THROW + 0.2; LADDER3.position.y = -dq + 2.0 + 0.0 - 4 * (1 - easeOut(prog(t, Q_THROW + 0.2, Q_THROW + 0.6))) * 0;
  // QUIT
  let qp, qpos = [WX, -dq, 0.05], qf = nrm3([1, 0, 0.6]); WR.pick = t < Q_THROW + 0.15;
  if (t < Q_STOP) qp = PICKSW(t * 2 * Math.PI * 2.4); else if (t < Q_THROW - 0.3) qp = mixPose(PICKSW(Q_STOP * 2 * Math.PI * 2.4), LOOKAROUND(t), ease(prog(t, Q_STOP, Q_STOP + 0.4)));
  else if (t < Q_UP0) qp = THROWP(ease(prog(t, Q_THROW - 0.3, Q_THROW + 0.2)));
  else if (t < Q_UP1) { const u = prog(t, Q_UP0, Q_UP1); qp = LADDER(t * 9); qpos = [WX, lerp(-dq, 0.05, u), ZB + 0.45]; qf = [0, 0, -1]; }
  else { const u = prog(t, Q_UP1, Q_UP1 + 2.4); qp = gaitPose(t * 9, false); qpos = [lerp(WX - 0.4, WX - 3.6, u), 0, -0.4]; qf = [-1, 0, 0]; }
  if (t > Q_UP1 + 2.4) WR.root.visible = false; else putChar(WR, breathe(qp, t), qpos, qf);
  WR.grey = 0.8 * prog(t, Q_STOP + 0.2, Q_THROW + 0.4);
  // KEEP
  let kp; if (t < T_GOLD) kp = PICKSW(t * 2 * Math.PI * 1.5, 0.9); else kp = mixPose(PICKSW(T_GOLD * 2 * Math.PI * 1.5, 0.9), VICT(t), ease(prog(t, T_GOLD + 0.1, T_GOLD + 0.6)));
  RT.pick = t < T_GOLD + 0.1; putChar(RT, breathe(kp, t, 0.4), [RX, -dk, 0.05], nrm3([-1, 0, 0.6]));
  RT.glowK = 0.35 + 0.5 * prog(t, T_GOLD, T_GOLD + 0.4); RT.glowCol = t > T_GOLD ? 'rgba(255,200,90,0.7)' : 'rgba(80,225,235,0.55)';
  // lights follow
  LQ.position.set(WX, -dq + 1.5, 0.5); LK.position.set(RX, -dk + 1.5, 0.5); LQ.intensity = t > Q_UP1 ? 0.8 : 2.5;
  SPOTS.W.target.position.set(WX, -dq, 0); SPOTS.R.target.position.set(RX, -dk, 0); SPOTS.W.intensity = lerp(110, 40, prog(t, Q_UP1, Q_UP1 + 1)); SPOTS.W.angle = SPOTS.R.angle = 0.3;
  const lk = prog(t, T_GOLD, T_GOLD + 0.4); GOLDL.position.set(RX, VEIN_Y + 0.6, 0.7); GOLDL.intensity = 16 * lk; veinM.emissiveIntensity = 0.9 + 1.2 * lk;
  HINT.position.set(WX, -3.3 + 0.15, 0.4); HINT.intensity = 3.5 * prog(t, 13.5, 15) * (0.8 + 0.2 * Math.sin(t * 3)); }
// pickaxe drawn in 2D along the forearms
const pickDraw = c => (P, r, k, ol) => { if (!c.pick) return; const hm = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const el = { x: (P.eL.x + P.eR.x) / 2, y: (P.eL.y + P.eR.y) / 2 }; const dx = hm.x - el.x, dy = hm.y - el.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const ex = hm.x + ux * 0.55 * k, ey = hm.y + uy * 0.55 * k; const bx = hm.x - ux * 0.08 * k, by = hm.y - uy * 0.08 * k; const nx = -uy, ny = ux;
  octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.06 * k; octx.beginPath(); octx.moveTo(bx, by); octx.lineTo(ex, ey); octx.stroke(); octx.strokeStyle = c.grey > 0.5 ? '#8a7a6a' : '#b8854a'; octx.lineWidth = 0.032 * k; octx.stroke();
  octx.fillStyle = c.grey > 0.5 ? '#8a8d94' : '#cfd3da'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.8; octx.beginPath(); octx.moveTo(ex + nx * 0.28 * k, ey + ny * 0.28 * k); octx.quadraticCurveTo(ex + ux * 0.07 * k, ey + uy * 0.07 * k, ex - nx * 0.28 * k, ey - ny * 0.28 * k); octx.lineTo(ex - nx * 0.22 * k - ux * 0.05 * k, ey - ny * 0.22 * k - uy * 0.05 * k); octx.quadraticCurveTo(ex - ux * 0.04 * k, ey - uy * 0.04 * k, ex + nx * 0.22 * k - ux * 0.05 * k, ey + ny * 0.22 * k - uy * 0.05 * k); octx.closePath(); octx.fill(); octx.stroke(); octx.restore(); };
WR.extra = pickDraw(WR); RT.extra = pickDraw(RT);
// ---------- fx ----------
const DIRT = ['#4a3522', '#6a4a30', '#2e2016', '#7a5a3a'];
function events(t) {
  const hitQ = Math.floor(t * 2.4), hitK = Math.floor(t * 1.5);
  if (t > 0.4 && t < Q_STOP) { const t0 = (hitQ + 0.5) / 2.4; if (t > t0 && t - t0 < 0.6) fx.push(['debris', WX + 0.25, -dQ(t0) + 0.05, 0.3, t0, 10, 0.35, DIRT]); }
  if (t > 0.6 && t < T_GOLD) { const t0 = (hitK + 0.5) / 1.5; if (t > t0 && t - t0 < 0.6) fx.push(['debris', RX - 0.25, -dK(t0) + 0.05, 0.3, t0, 10, 0.35, DIRT]); }
  if (t > Q_THROW && t < Q_THROW + 1.5) { const u = prog(t, Q_THROW, Q_THROW + 0.8); fx.push(['glow', WX + 0.2 + 0.6 * u, -3.3 + 0.8 + 1.6 * u - 2.2 * u * u, 0.4, 0.08, 'rgba(200,200,200,0.6)', 1 - u]); }
  if (t > Q_THROW + 0.8 && t < Q_THROW + 2) fx.push(['dust', WX + 0.3, -3.3, 0.3, Q_THROW + 0.8, 0.3, '120,100,80']);
  if (t > T_GOLD && t < T_GOLD + 1) { fx.push(['burst', RX, VEIN_Y + 0.1, 0.4, T_GOLD, 80, '#ffd070', 1.2]); fx.push(['debris', RX, VEIN_Y + 0.1, 0.4, T_GOLD, 30, 0.8, ['#ffd070', '#ffb52e', '#fff0b0', '#c88a1a']]); }
  if (t > T_GOLD) fx2.push(['motes', '#ffd27a', '#ffe9b0', 46, -70]);
}
// light beam rising out of the gold shaft
function beam(t) { const a = prog(t, T_GOLD, T_GOLD + 0.6); if (a <= 0) return; const q0 = scrW(RX, VEIN_Y, 0.2), q1 = scrW(RX, 6, 0.2); const k = kAt(q0); octx.save(); octx.globalCompositeOperation = 'lighter';
  const gr = octx.createLinearGradient(0, q0.y, 0, q1.y); gr.addColorStop(0, `rgba(255,200,90,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,200,90,0)'); octx.fillStyle = gr; const w = HW * k; octx.fillRect(q0.x - w, q1.y, w * 2, q0.y - q1.y); octx.restore(); }
function UI(t) { if (CLEAN) return; const a = prog(t, 0.05, 0.5); octx.save(); octx.globalAlpha = a;
  const wg = 0.8 * prog(t, Q_STOP + 0.2, Q_THROW + 0.4); conceptTag(WX, 2.25, 'QUIT', dQ(t).toFixed(1) + ' M', mixHex(WCOL, GREYC, wg), mixHex(WSUB, GREYC, wg), 0, 60);
  const pg = prog(t, T_GOLD, T_GOLD + 0.4); conceptTag(RX, 2.25, 'KEEP GOING', dK(t).toFixed(1) + ' M', mixHex(RCOL, GOLDC, pg), mixHex(RSUB, GOLDS, pg), 1.2 * pulse(t, T_GOLD, 0.3), 52); octx.restore(); }
function CAMF(t) { const u = ease(prog(t, 0, 11)); const ly = lerp(0.6, -1.35, u), d = lerp(8.6, 10.3, u); const fin = ease(prog(t, T_GOLD - 0.2, T_GOLD + 2)); return { cp: [0.2 * fin, ly + 0.2, d - 0.5 * fin], look: [0.2 * fin, ly - 0.1 * fin, 0], fov: 50 }; }
SHAKE = t => 0.004 + 0.06 * pulse(t, T_GOLD, 0.3);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  beam(t); goldRays(RX, VEIN_Y + 0.3, 0.3, prog(t, T_GOLD, T_GOLD + 0.5), t, 3.2); drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.55); UI(t);
  frameEnd(t, 0.12 * pulse(t, T_GOLD, 0.2)); overlay('#000', Math.max(prog(t, 21.2, 22.0), t < 0.25 ? 1 - t / 0.25 : 0));
};
