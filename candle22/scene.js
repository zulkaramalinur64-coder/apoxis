// ================= ANGER vs CALM — two candles. Anger's huge red flame burns its candle down in 8 s and dies; calm's small steady flame lasts and lights every candle on the stage. 22 s =================
const BLOOMK = 0.85, TEND = 22, T_OUT = 7.8, T_SPREAD = 12.4, T_FULL = 17.2;
lanePools([['W', WX - 0.15, 0xffc0a0], ['R', RX + 0.15, 0xffe8c8]]);
for (const k in SPOTS) SPOTS[k].intensity = 45; for (const k in POOLS) POOLS[k].material.opacity = 0.18; for (const k in CONES) CONES[k].material.opacity = 0.025;
hemi.intensity = 0.18; fillL.intensity = 0.2;
// ---------- candles ----------
const waxA = std(0xc0262e, 0.55, 0.0, { emissive: 0x400808, emissiveIntensity: 0.4 }), waxC = std(0xf2e6cc, 0.6, 0.0, { emissive: 0x302010, emissiveIntensity: 0.25 }), wickM = std(0x111111, 0.9);
function candle(x, z, r, h, mat) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 1, 28), mat); b.position.y = 0.5; b.castShadow = b.receiveShadow = true; g.add(b);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), wickM); w.position.y = 1.02; g.add(w);
  const pd = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.012, 28), mat); pd.position.y = 0.006; pd.scale.set(r * 1.1, 1, r * 1.1); g.add(pd);
  g.position.set(x, 0, z); scene.add(g); const c = { g, b, w, pd, r, h0: h, x, z, h }; setCandle(c, h); return c; }
function setCandle(c, h) { c.h = h; c.b.scale.y = Math.max(0.001, h); c.b.position.y = h / 2; c.b.visible = h > 0.004; c.w.position.y = h + 0.02; c.w.visible = h > 0.004; }
const CA = candle(WX + 0.55, 0.35, 0.16, 1.05, waxA), CC = candle(RX - 0.55, 0.35, 0.16, 1.05, waxC);
// the room of unlit candles behind
const CANDLES = []; for (let i = 0; i < 26; i++) { const a = rnd(i * 1.7) , ring = i % 3; const x = (rnd(i * 3.3) - 0.5) * 6.4; const z = -0.6 - 0.9 * ring - rnd(i * 5.1) * 0.7; if (Math.abs(x - CC.x) < 0.3 && z > -0.9) continue;
  const c = candle(x, z, 0.06 + 0.05 * rnd(i * 7.7), 0.25 + 0.7 * rnd(i * 2.9), waxC); CANDLES.push(c); }
CANDLES.forEach(c => c.d = Math.hypot(c.x - CC.x, c.z - CC.z)); CANDLES.sort((a, b) => a.d - b.d); CANDLES.forEach((c, i) => c.tl = T_SPREAD + 0.25 + 4.5 * Math.pow(i / (CANDLES.length - 1), 0.85));
const LA = new THREE.PointLight(0xff5a20, 0, 6, 1.5), LC = new THREE.PointLight(0xffc070, 0, 5, 1.6), LR1 = new THREE.PointLight(0xffb050, 0, 7, 1.4), LR2 = new THREE.PointLight(0xffb050, 0, 7, 1.4); scene.add(LA, LC, LR1, LR2);
LR1.position.set(-1.8, 1.2, -1.4); LR2.position.set(1.8, 1.2, -1.6);
// ---------- poses ----------
const RAGE = t => ({ lean: 0.12 + 0.04 * Math.sin(t * 9), head: -0.2 + 0.08 * Math.sin(t * 13), py: 0, L: [0.15 + 0.15 * Math.max(0, Math.sin(t * 7)), -0.2, 0.25], R: [0.15 + 0.15 * Math.max(0, -Math.sin(t * 7)), -0.2, 0.25], aL: [0.6, 1.15 + 0.35 * Math.sin(t * 17), 2.3, 0.2], aR: [0.6, 1.15 + 0.35 * Math.sin(t * 17 + 2), 2.3, 0.2] });
const SCREAM = t => ({ lean: -0.18, head: -0.5 + 0.05 * Math.sin(t * 30), py: 0, L: [0.1, 0, 0.3], R: [0, 0, 0.3], aL: [0.2, 0.9, 0.6 + 0.2 * Math.sin(t * 25), 0], aR: [0.2, 0.9, 0.6 + 0.2 * Math.sin(t * 25 + 1), 0] });
const SAG = t => ({ lean: 0.3, head: 0.45, py: -0.33, L: [1.35, -1.25, 0.35], R: [1.45, -1.6, 0.3], aL: [0.75, 0.35, 0.6, 0], aR: [0.75, 0.35, 0.6, 0] });
const LOOKU = t => ({ lean: -0.1, head: -0.35, py: -0.33, L: [1.35, -1.25, 0.35], R: [1.45, -1.6, 0.3], aL: [-0.35, 0.35, 0.2, 0], aR: [-0.35, 0.35, 0.2, 0] });
const MEDIT = t => ({ lean: 0.02 + 0.01 * Math.sin(t * 1.3), head: 0.12 + 0.02 * Math.sin(t * 1.3), py: -0.4, L: [1.5, -2.5, 0.75], R: [1.5, -2.5, 0.75], aL: [0.5, 0.55, 0.5, 0], aR: [0.5, 0.55, 0.5, 0] });
const OFFER = t => ({ lean: 0.1, head: 0.2, py: -0.4, L: [1.5, -2.5, 0.75], R: [1.5, -2.5, 0.75], aL: [0.5, 0.55, 0.5, 0], aR: [1.1, 0.2, 0.25, 0] });
const OPENA = t => ({ lean: -0.05, head: -0.2, py: 0, L: [0.05, 0, 0.2], R: [0, 0, 0.2], aL: [0.6, 1.9, 0.15, 0], aR: [0.6, 1.9, 0.15, 0] });
const hA = t => CA.h0 * (1 - Math.pow(prog(t, 0.3, T_OUT), 1.25));
const hC = t => CC.h0 * (1 - 0.05 * prog(t, 0, 20));
function placeAll(t) {
  setCandle(CA, hA(t)); CA.pd.scale.set(0.18 + 0.32 * prog(t, 0.3, T_OUT), 1, 0.18 + 0.32 * prog(t, 0.3, T_OUT)); setCandle(CC, hC(t));
  for (const c of CANDLES) setCandle(c, c.h0 * (1 - 0.06 * prog(t, c.tl, c.tl + 10)));
  // anger
  let wp; if (t < T_OUT - 1.2) wp = RAGE(t); else if (t < T_OUT + 0.2) wp = mixPose(RAGE(t), SCREAM(t), ease(prog(t, T_OUT - 1.2, T_OUT - 0.7))); else if (t < T_FULL) wp = mixPose(SCREAM(t), SAG(t), ease(prog(t, T_OUT + 0.2, T_OUT + 1.0))); else wp = mixPose(SAG(t), LOOKU(t), ease(prog(t, T_FULL, T_FULL + 0.8)));
  putChar(WR, breathe(wp, t), [WX - 0.15, 0, 0.15], nrm3([0.5, 0, 1])); WR.grey = 0.8 * prog(t, T_OUT + 0.3, T_OUT + 1.3); WR.glowCol = 'rgba(255,60,30,0.7)'; WR.glowK = 0.35 + 0.25 * (1 - prog(t, T_OUT, T_OUT + 0.5));
  // calm
  let rp; if (t < T_SPREAD - 0.3) rp = MEDIT(t); else if (t < T_FULL) rp = mixPose(MEDIT(t), OFFER(t), ease(prog(t, T_SPREAD - 0.3, T_SPREAD + 0.2))); else rp = mixPose(OFFER(t), OPENA(t), ease(prog(t, T_FULL + 0.1, T_FULL + 0.9)));
  putChar(RT, breathe(rp, t, 0.4), [RX + 0.15, 0, 0.15], nrm3([-0.5, 0, 1])); RT.glowK = 0.35 + 0.5 * prog(t, T_FULL, T_FULL + 0.4); RT.glowCol = t > T_FULL ? 'rgba(255,200,90,0.7)' : 'rgba(80,225,235,0.55)';
  // lights
  const fa = t < T_OUT ? 1 : 0; LA.position.set(CA.x, CA.h + 0.5, CA.z + 0.2); LA.intensity = fa * (6 + 3 * Math.sin(t * 23) + 2 * Math.sin(t * 37));
  LC.position.set(CC.x, CC.h + 0.25, CC.z + 0.25); LC.intensity = 2.2 + 0.15 * Math.sin(t * 3);
  const lit = CANDLES.filter(c => t > c.tl).length / CANDLES.length; LR1.intensity = LR2.intensity = 7 * lit + 4 * prog(t, T_FULL, T_FULL + 0.5);
  const wd = prog(t, T_OUT, T_OUT + 0.6); SPOTS.W.intensity = lerp(45, 12, wd); POOLS.W.material.opacity = lerp(0.18, 0.04, wd);
  hemi.intensity = 0.18 + 0.2 * lit; }
// ---------- flames (2D) ----------
function drawFlame(x, y, z, hgt, wid, cols, a, t, seed, wild = 0) { if (a <= 0.01) return; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); const H = hgt * k, Wd = wid * k;
  const sw = Math.sin(t * (3 + wild * 9) + seed) * 0.1 * (1 + wild * 0.5) + Math.sin(t * (7 + wild * 15) + seed * 2) * 0.05 * (1 + wild * 0.6); const hh = H * (1 + 0.06 * Math.sin(t * 11 + seed) + wild * 0.18 * Math.sin(t * 17 + seed));
  octx.save(); octx.globalAlpha = a; octx.globalCompositeOperation = 'lighter';
  const g0 = octx.createRadialGradient(q.x, q.y - hh * 0.35, 0, q.x, q.y - hh * 0.35, hh * 1.6); g0.addColorStop(0, cols[3]); g0.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = g0; octx.fillRect(q.x - hh * 1.6, q.y - hh * 2, hh * 3.2, hh * 3.2);
  for (const [s, col] of [[1, cols[0]], [0.7, cols[1]], [0.38, cols[2]]]) { const w2 = Wd * s, h2 = hh * (0.4 + 0.6 * s); octx.fillStyle = col; octx.beginPath(); octx.moveTo(q.x, q.y + w2 * 0.35); octx.bezierCurveTo(q.x - w2, q.y + w2 * 0.2, q.x - w2 * 0.8, q.y - h2 * 0.45, q.x + sw * h2, q.y - h2); octx.bezierCurveTo(q.x + w2 * 0.8, q.y - h2 * 0.45, q.x + w2, q.y + w2 * 0.2, q.x, q.y + w2 * 0.35); octx.fill(); }
  octx.restore(); }
const COL_A = ['rgba(255,40,20,0.85)', 'rgba(255,120,30,0.85)', 'rgba(255,230,140,0.9)', 'rgba(255,60,20,0.35)'], COL_C = ['rgba(255,150,40,0.8)', 'rgba(255,200,90,0.85)', 'rgba(255,250,220,0.95)', 'rgba(255,170,60,0.3)'];
function flames(t) {
  if (t < T_OUT) { const sp = 1 - 0.85 * prog(t, T_OUT - 0.35, T_OUT); drawFlame(CA.x, CA.h + 0.03, CA.z, (0.75 + 0.25 * prog(t, 0, T_OUT)) * sp, 0.24 * sp, COL_A, 1, t, 1, 1); }
  drawFlame(CC.x, CC.h + 0.03, CC.z, 0.17, 0.05, COL_C, 1, t, 2, 0);
  for (let i = 0; i < CANDLES.length; i++) { const c = CANDLES[i]; const a = prog(t, c.tl, c.tl + 0.2); if (a > 0) drawFlame(c.x, c.h + 0.02, c.z, 0.13, 0.04, COL_C, a, t, 3 + i, 0); } }
function events(t) {
  if (t < T_OUT) for (let i = 0; i < 10; i++) { const p = (t * 1.8 + i / 10) % 1; fx.push(['glow', CA.x + 0.25 * Math.sin(i * 3 + t * 4) * p, CA.h + 0.3 + 1.6 * p, CA.z, 0.04, 'rgba(255,150,60,0.9)', 1 - p]); }
  if (t > T_OUT - 0.1 && t < T_OUT + 6) for (let i = 0; i < 14; i++) { const p = ((t - T_OUT) * 0.35 + i / 14) % 1; if ((t - T_OUT) * 0.35 < i / 14) continue; const a = (1 - p) * (1 - prog(t, T_OUT + 3.5, T_OUT + 6)); fx.push(['glow', CA.x + 0.15 * Math.sin(p * 9 + i), 0.15 + 2.4 * p, CA.z, 0.12 + 0.35 * p, 'rgba(150,150,160,0.5)', 0.6 * a]); }
  // embers travel from calm's flame to each candle just before it lights
  for (const c of CANDLES) { const u = prog(t, c.tl - 0.45, c.tl); if (u > 0 && u < 1) { const x = lerp(CC.x, c.x, u), z = lerp(CC.z, c.z, u), y = lerp(CC.h + 0.2, c.h + 0.1, u) + 0.6 * Math.sin(Math.PI * u); fx2.push(['glow', x, y, z, 0.07, 'rgba(255,210,120,1)', 1]); }
    if (t > c.tl && t < c.tl + 0.6) fx2.push(['burst', c.x, c.h + 0.1, c.z, c.tl, 8, '#ffd070', 0.12]); }
  if (t > T_FULL && t < T_FULL + 1) fx2.push(['burst', CC.x, CC.h + 0.3, CC.z, T_FULL, 60, '#ffd070', 1.0]);
  if (t > T_FULL) fx2.push(['motes', '#ffd27a', '#ffe9b0', 44, -45]);
}
function UI(t) { if (CLEAN) return; const a = prog(t, 0.05, 0.5); octx.save(); octx.globalAlpha = a;
  const wg = 0.8 * prog(t, T_OUT + 0.3, T_OUT + 1.3); conceptTag(WX - 0.1, 3.05, 'ANGER', Math.round(100 * hA(t) / CA.h0) + '%', mixHex('#ff5a3a', GREYC, wg), mixHex('#ffa080', GREYC, wg), 0);
  const pg = prog(t, T_FULL, T_FULL + 0.4); conceptTag(RX + 0.1, 3.05, 'CALM', Math.round(100 * hC(t) / CC.h0) + '%', mixHex(RCOL, GOLDC, pg), mixHex(RSUB, GOLDS, pg), 1.2 * pulse(t, T_FULL, 0.3)); octx.restore(); }
function CAMF(t) { const u = ease(prog(t, T_SPREAD - 1, T_FULL + 1.5)); const d = lerp(8.6, 10.6, u) + 0.3 * prog(t, 0, 8), ly = lerp(1.4, 1.55, u); return { cp: [0, ly + 0.45, d], look: [0, ly, -0.4 * u], fov: 50 }; }
SHAKE = t => 0.004 + 0.01 * (t < T_OUT ? 1 : 0) + 0.04 * pulse(t, T_FULL, 0.3);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  goldRays(CC.x, 1.2, CC.z - 0.5, 0.8 * prog(t, T_FULL, T_FULL + 0.6), t, 4.0); flames(t); drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.6); UI(t);
  frameEnd(t, 0.1 * pulse(t, T_FULL, 0.2)); overlay('#000', Math.max(prog(t, 21.2, 22.0), t < 0.25 ? 1 - t / 0.25 : 0));
};
