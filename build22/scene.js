// ================= SCROLLING vs BUILDING — same 4 hours a day. One scrolls into a pile of glowing phones that dies; the other lays one gold brick at a time and ends with a lit house. 22 s =================
const BLOOMK = 0.7, TEND = 22, HT0 = 0.5, HT1 = 16.3, T_ROOF = 15.4, T_LIGHT = 17.0, T_DEAD = 16.4;
const SX = -1.35, HX = 0.5, BX = 1.62;                // scroller, house centre, builder
lanePools([['W', SX, 0xc8dcff], ['R', 0.85, 0xffe8c8]]);
POOLS.R.scale.set(1.5, 1, 1.2); CONES.R.scale.set(1.4, 1, 1.4);
// ---------- gold brick house ----------
const BW = 0.3, BH = 0.15, BD = 0.2, NC = 5, NR = 9, HZ = -0.55;
const brickT = TX(64, 32, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#c88a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); speck(g, w, h, 200, 0.15); g.strokeStyle = 'rgba(60,30,0,.6)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); });
const brickM = std(0xffffff, 0.35, 0.5, { map: brickT, emissive: 0xffa21e, emissiveIntensity: 0.25 });
const SLOTS = []; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { if (c === 1 && r < 4) continue; if (c === 3 && (r === 4 || r === 5)) continue; SLOTS.push([HX + (c - (NC - 1) / 2) * BW, BH / 2 + r * BH]); }
const BRICKS = SLOTS.map(([x, y]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.012, BH - 0.012, BD), brickM); m.position.set(x, y, HZ); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; });
const roofShape = new THREE.Shape(); const RW2 = NC * BW / 2 + 0.18; roofShape.moveTo(-RW2, 0); roofShape.lineTo(RW2, 0); roofShape.lineTo(0, 0.62); roofShape.closePath();
const roofM = std(0xffc24a, 0.3, 0.6, { emissive: 0xffa21e, emissiveIntensity: 0.35 });
const ROOF = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: BD + 0.12, bevelEnabled: false }), roofM); ROOF.position.set(HX, NR * BH, HZ - (BD + 0.12) / 2); ROOF.castShadow = true; scene.add(ROOF);
const winM = new THREE.MeshBasicMaterial({ color: 0x1a1208, toneMapped: false });
const DOOR = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.02, 4 * BH - 0.01), winM); DOOR.position.set(HX + (1 - 2) * BW, 2 * BH, HZ + 0.005); scene.add(DOOR);
const WIN = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.02, 2 * BH - 0.01), winM); WIN.position.set(HX + (3 - 2) * BW, 5 * BH, HZ + 0.005); scene.add(WIN);
const backWall = new THREE.Mesh(new THREE.PlaneGeometry(NC * BW, NR * BH), std(0x0a0806, 0.9)); backWall.position.set(HX, NR * BH / 2, HZ - BD / 2 - 0.01); scene.add(backWall);
const HOUSEL = new THREE.PointLight(0xffb050, 0, 5, 1.5); HOUSEL.position.set(HX, 0.8, HZ + 0.7); scene.add(HOUSEL);
// brick supply pile next to the builder
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.012, BH - 0.012, BD), brickM); m.position.set(BX + 0.45 + (i % 3) * 0.02, BH / 2 + Math.floor(i / 2) * BH * 0.98, 0.35 + (i % 2) * 0.22); m.rotation.y = 1.3 + 0.1 * i; m.castShadow = true; scene.add(m); }
// bricks placed: rate speeds up (montage)
function brickPh(t) { const a = 1.2, b = 4.0; if (t < 0.8) return 0; const u = t - 0.8; let p = a * u; p += (b - a) * (t < 3 ? 0 : t < 11 ? (t - 3) ** 2 / 16 : 4 + (t - 11)); return p; }
const nBricks = t => Math.min(SLOTS.length, Math.floor(brickPh(t)));
// ---------- the phone pile ----------
const phoneScrT = canvasTex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ec8ff'); gr.addColorStop(1, '#4a7aff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(8, 14 + i * 18, w - 16, 9); } });
const phScrM = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: phoneScrT, emissiveIntensity: 1.2 }); const phBodyM = std(0x111216, 0.5, 0.3);
const PHONES = []; for (let i = 0; i < 46; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.26), phBodyM); g.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.122, 0.24), phScrM); s.rotation.x = -Math.PI / 2; s.position.y = 0.0085; g.add(s);
  const a = rnd(i * 3.1) * Math.PI * 2, rr = 0.35 + 0.5 * Math.sqrt(rnd(i * 5.7)); g.position.set(SX + Math.cos(a) * rr * 1.1, 0.008 + 0.018 * Math.floor(rnd(i * 2.2) * 3 * (i / 46 + 0.3)), 0.1 + Math.sin(a) * rr * 0.7); g.rotation.set((rnd(i) - 0.5) * 0.3, rnd(i * 9) * 6.28, (rnd(i * 4) - 0.5) * 0.3); g.userData.t0 = 1.0 + 14.5 * Math.pow(i / 46, 0.85); g.visible = false; scene.add(g); PHONES.push(g); }
const PHL = new THREE.PointLight(0x6a9cff, 3, 4, 1.6); PHL.position.set(SX, 0.9, 0.7); scene.add(PHL);
// ---------- poses ----------
const SITPH = t => ({ lean: 0.12, head: 0.45, py: -0.33, L: [1.45, -1.55, 0.3], R: [1.4, -1.45, 0.3], aL: [0.6, 0.25, 1.2, 0], aR: [0.75, 0.15, 1.75 + 0.06 * Math.sin(t * 9) * (t < T_DEAD ? 1 : 0), 0] });
const SITSLUMP = t => ({ lean: 0.35, head: 0.15, py: -0.33, L: [1.45, -1.55, 0.3], R: [1.4, -1.45, 0.3], aL: [0.6, 0.25, 0.9, 0], aR: [0.55, 0.15, 1.3, 0] });
const SITLOOKH = t => ({ lean: -0.05, head: -0.25, py: -0.33, L: [1.45, -1.55, 0.3], R: [1.4, -1.45, 0.3], aL: [0.4, 0.3, 0.6, 0], aR: [0.5, 0.2, 1.2, 0] });
const PROUD = t => ({ lean: -0.05, head: -0.2, py: 0, L: [0.05, 0, 0.2], R: [0, 0, 0.2], aL: [0.2, 0.55, 2.1, 0.4], aR: [0.2, 0.55, 2.1, 0.4] });
function placeAll(t) {
  const nb = nBricks(t); BRICKS.forEach((m, i) => { const tb = i + 1; const ph = brickPh(t); const u = clamp(ph - i); m.visible = i < nb || u > 0; if (i >= nb) { m.visible = false; } else { const age = ph - (i + 1); const s = age < 0.6 ? 1 + 0.35 * Math.sin(Math.PI * clamp(age / 0.6)) : 1; m.scale.setScalar(s); } });
  const ru = easeOut(prog(t, T_ROOF, T_ROOF + 0.35)); ROOF.visible = ru > 0; ROOF.scale.set(1, Math.max(0.01, ru), 1); ROOF.position.y = NR * BH + 0.4 * (1 - ru);
  const lt = prog(t, T_LIGHT, T_LIGHT + 0.3); winM.color.set(mixHex('#1a1208', '#e8b860', lt)); HOUSEL.intensity = 4 * lt; brickM.emissiveIntensity = 0.22 + 0.12 * lt; DOOR.visible = WIN.visible = backWall.visible = t > T_ROOF; roofM.emissiveIntensity = 0.3 + 0.3 * lt;
  // phones
  const dead = prog(t, T_DEAD, T_DEAD + 0.25); const flick = t > T_DEAD - 0.4 && t < T_DEAD ? (Math.sin(t * 70) > 0 ? 1 : 0.3) : 1;
  for (const g of PHONES) { const u = prog(t, g.userData.t0, g.userData.t0 + 0.15); g.visible = u > 0; g.scale.setScalar(easeOut(u)); }
  phScrM.emissiveIntensity = 1.2 * (1 - dead) * flick; PHL.intensity = (2 + 4 * prog(t, 1, 15)) * (1 - dead) * flick;
  // scroller
  const wp = t < T_DEAD ? SITPH(t) : t < T_LIGHT ? mixPose(SITPH(t), SITSLUMP(t), ease(prog(t, T_DEAD, T_DEAD + 0.5))) : mixPose(SITSLUMP(t), SITLOOKH(t), ease(prog(t, T_LIGHT + 0.1, T_LIGHT + 0.8)));
  WR.phoneOn = t < T_DEAD + 0.05; putChar(WR, breathe(wp, t), [SX, 0, 0.1], nrm3([1, 0, t > T_LIGHT ? 0.15 : 0.55]));
  WR.grey = 0.75 * prog(t, T_DEAD, T_DEAD + 0.8); WR.glowCol = 'rgba(90,150,255,0.55)';
  const wd = prog(t, T_DEAD, T_DEAD + 0.6); SPOTS.W.intensity = lerp(70, 18, wd); POOLS.W.material.opacity = lerp(0.3, 0.06, wd); CONES.W.material.opacity = lerp(0.045, 0.01, wd);
  // builder: grab from pile -> place on the next slot (right-hand IK)
  const ph = brickPh(t), k = Math.floor(ph), u = ph - k; const slot = SLOTS[Math.min(k, SLOTS.length - 1)];
  const working = t > 0.8 && k < SLOTS.length; const bend = working ? Math.max(0, Math.sin(Math.PI * clamp(u / 0.45))) : 0;
  let bp = { lean: 0.15 + 0.75 * bend, head: -0.1 - 0.2 * bend, py: -0.12 * bend, L: [0.1 + 0.7 * bend, -0.1 - 0.9 * bend, 0.2], R: [0.1 + 0.7 * bend, -0.1 - 0.9 * bend, 0.2], aL: [0.3 + 0.6 * bend, 0.3, 0.5, 0], aR: [0.6, 0.25, 0.3, 0] };
  if (!working) bp = mixPose(STANDB, PROUD(t), ease(prog(t, T_ROOF + 0.4, T_LIGHT + 0.6)));
  const face = working ? nrm3([-1, 0, -0.25 + 0.5 * bend]) : nrm3([lerp(-1, -0.2, ease(prog(t, T_ROOF, T_LIGHT))), 0, lerp(-0.2, 1, ease(prog(t, T_ROOF, T_LIGHT)))]);
  putChar(RT, breathe(bp, t, 0.5), [BX, 0, 0.15], face);
  if (working) { const pile = new THREE.Vector3(BX + 0.45, 0.25, 0.45); const slotP = new THREE.Vector3(slot[0] + 0.05, slot[1] + 0.02, HZ + BD / 2 + 0.06); const v = u < 0.45 ? pile.clone().lerp(slotP, 0) : pile.clone().lerp(slotP, ease(prog(u, 0.45, 0.95)));
    const s0 = handW(RT, 'R'); const reach = u < 0.45 ? ease(prog(u, 0.1, 0.4)) : 1; armIK(RT, 'R', s0.clone().lerp(v, reach)); RT.carry = u > 0.42 && u < 0.97; } else RT.carry = false;
  RT.glowK = 0.35 + 0.4 * prog(t, T_LIGHT, T_LIGHT + 0.4); RT.glowCol = t > T_LIGHT ? 'rgba(255,200,90,0.7)' : 'rgba(80,225,235,0.55)';
}
RT.extra = (P, r, k, ol) => { if (!RT.carry) return; const h = P.hR; octx.save(); octx.fillStyle = DARK; octx.fillRect(h.x - 0.17 * k, h.y - 0.09 * k, 0.34 * k, 0.15 * k); octx.fillStyle = '#ffc94a'; octx.fillRect(h.x - 0.15 * k, h.y - 0.07 * k, 0.3 * k, 0.11 * k); octx.restore(); };
// ---------- fx ----------
function events(t) { const ph = brickPh(t), nb = nBricks(t);
  for (let i = Math.max(0, nb - 2); i < nb; i++) { const tb = brickTime(i + 1); if (t - tb < 0.5) fx.push(['burst', SLOTS[i][0], SLOTS[i][1], HZ + 0.15, tb, 10, '#ffd070', 0.12]); }
  if (t > T_ROOF + 0.3 && t < T_ROOF + 1.3) fx.push(['dust', HX, NR * BH, HZ, T_ROOF + 0.3, 0.6, '255,210,140']);
  if (t > T_LIGHT && t < T_LIGHT + 1) fx.push(['burst', HX, 1.0, HZ + 0.3, T_LIGHT, 60, '#ffd070', 1.0]);
  if (t > T_LIGHT) fx2.push(['motes', '#ffd27a', '#ffe9b0', 40, -50]);
  if (t > T_DEAD && t < T_DEAD + 1.4) fx.push(['dust', SX, 0.3, 0.1, T_DEAD, 0.35, '120,140,170']);
  if (t < T_DEAD) fx.push(['glow', SX + 0.15, 0.75, 0.35, 0.7 + 0.5 * prog(t, 1, 15), 'rgba(90,140,255,0.35)', 0.6]);
}
function brickTime(n) { let lo = 0.8, hi = TEND; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (brickPh(m) < n) lo = m; else hi = m; } return hi; }
function UI(t) { if (CLEAN) return; const a = prog(t, 0.05, 0.5); octx.save(); octx.globalAlpha = a; const hrs = fmtK(Math.round(1460 * prog(t, HT0, HT1) / 10) * 10) + ' H';
  const wg = 0.8 * prog(t, T_DEAD, T_DEAD + 0.8); conceptTag(SX, 3.05, 'SCROLLING', hrs, mixHex(WCOL, GREYC, wg), mixHex(WSUB, GREYC, wg), 0, 56);
  const pg = prog(t, T_LIGHT, T_LIGHT + 0.4); conceptTag(0.95, 3.05, 'BUILDING', hrs, mixHex(RCOL, GOLDC, pg), mixHex(RSUB, GOLDS, pg), 1.2 * pulse(t, T_LIGHT, 0.3), 56); octx.restore(); }
function CAMF(t) { const u = ease(prog(t, 0, 19)); const d = lerp(9.0, 10.0, u), ly = lerp(1.45, 1.55, u); const fin = ease(prog(t, T_LIGHT - 0.3, T_LIGHT + 2.5)); return { cp: [lerp(0, 0.1, fin), ly + 0.35, d - 0.5 * fin], look: [lerp(0, 0.1, fin), ly, 0], fov: 50 }; }
SHAKE = t => 0.004 + 0.03 * pulse(t, T_ROOF + 0.3, 0.2) + 0.04 * pulse(t, T_LIGHT, 0.3);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  goldRays(HX, 1.0, HZ - 0.3, prog(t, T_LIGHT, T_LIGHT + 0.5), t, 3.0); drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.55); UI(t);
  frameEnd(t, 0.1 * pulse(t, T_LIGHT, 0.2)); overlay('#000', Math.max(prog(t, 21.2, 22.0), t < 0.25 ? 1 - t / 0.25 : 0));
};
