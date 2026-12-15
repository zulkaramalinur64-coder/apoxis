// ================= SAME PAYCHECK — 30 s =================
// ---------- room decor: YOU = dark gamer studio, HIM = bright loft ----------
const emis = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });
const plane = (w, h, mat, x, y, z, ry, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };
{ const g = roomA.g;
  box(6.1, 0.035, 0.035, emis(0xb04dff, 3), 0, 2.95, -2.47, g); box(0.035, 0.035, 5.1, emis(0x3d6bff, 3), -2.97, 2.95, 0, g);
  box(1.25, 0.025, 0.025, emis(0xb04dff, 2.5), -1.95, 0.05, -0.38, g);
  for (const [c, x, y, z, k] of [[0xa040ff, -1.4, 2.5, -1.8, 6], [0x3d6bff, 1.9, 2.3, -1.6, 6], [0xff3d8a, -2.4, 0.4, -0.2, 1.5]]) { const l = new THREE.PointLight(c, k, 5, 1.6); l.position.set(x, y, z); g.add(l); }
  const gameTex = canvasTex(256, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b1a5c'); gr.addColorStop(1, '#ff3d8a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#1a0f2e'; for (let i = 0; i < 9; i++) c.fillRect(i * 30, h - 30 - Math.random() * 60, 26, 120); c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(190, 40, 18, 0, 7); c.fill(); c.fillStyle = '#7dffb2'; c.fillRect(20, 12, 80, 8); });
  const gm = new THREE.MeshBasicMaterial({ map: gameTex });
  for (const x of [1.42, 2.08]) { box(0.6, 0.36, 0.03, std(0x0b0b0d, 0.4), x, 1.13, -2.36, g); plane(0.56, 0.32, gm, x, 1.13, -2.343, 0, g); box(0.04, 0.3, 0.04, std(0x111111, 0.4), x, 0.9, -2.38, g); }
  box(0.46, 0.02, 0.15, std(0x111111, 0.5), 1.75, 0.78, -1.98, g); box(0.44, 0.01, 0.01, emis(0x00e5ff, 3), 1.75, 0.792, -1.91, g);
  const canM = std(0x2ad16f, 0.3, 0.6); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12), canM); m.position.set(2.2 + (i % 2) * 0.08, 0.83 + Math.floor(i / 2) * 0.12, -1.95); g.add(m); }
  box(0.5, 0.55, 0.06, std(0xd01e2e, 0.6), 1.75, 1.05, -1.08, g); box(0.18, 0.5, 0.065, std(0x111111, 0.6), 1.75, 1.06, -1.08, g);
  const laundry = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 10), std(0x55607a, 1)); laundry.scale.set(1.2, 0.45, 1); laundry.position.set(1.75, 0.56, -1.35); laundry.castShadow = true; g.add(laundry);
  for (const [x, z, s] of [[2.65, -0.7, 1], [2.75, -0.2, 0.8]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28 * s, 14, 10), std(0x0d0d10, 0.3)); b.scale.set(1, 1.15, 1); b.position.set(x, 0.3 * s, z); b.castShadow = true; g.add(b); }
  const poster = (cols, word) => canvasTex(256, 360, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(w / 2, h * 0.45, 80, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 46px Inter, sans-serif'; c.textAlign = 'center'; c.fillText(word, w / 2, h - 40); });
  plane(0.62, 0.86, std(0xffffff, 0.8, 0, { map: poster(['#ff3d8a', '#2b1a5c'], 'GG') }), -2.99, 1.65, -1.5, Math.PI / 2, g);
  plane(0.46, 0.64, std(0xffffff, 0.8, 0, { map: poster(['#00c2ff', '#1a103a'], 'LVL 99') }), 0.82, 1.8, -2.49, 0, g);
}
const artTex = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#efe7da'; c.fillRect(0, 0, w, h); c.fillStyle = '#c56b45'; c.beginPath(); c.arc(170, 170, 95, 0, 7); c.fill(); c.fillStyle = '#3f5a4a'; c.fillRect(260, 60, 150, 190); c.fillStyle = '#d9a441'; c.beginPath(); c.arc(330, 120, 40, 0, 7); c.fill(); c.strokeStyle = '#1d1d1d'; c.lineWidth = 6; c.beginPath(); c.moveTo(40, 250); c.bezierCurveTo(180, 120, 320, 300, 470, 160); c.stroke(); });
const PAN = [1.42, 0.95, 0.9];
{ const g = roomB.g;
  const slat = std(0x9a7350, 0.6); for (let i = 0; i < 22; i++) box(0.06, 2.9, 0.04, slat, 0.65 + i * 0.11, 1.45, -2.47, g);
  // desk lamp + plant + notebook
  box(0.12, 0.02, 0.12, std(0x222222, 0.4, 0.6), 2.25, 0.775, -2.3, g); box(0.02, 0.36, 0.02, std(0x222222, 0.4, 0.6), 2.25, 0.96, -2.3, g); box(0.16, 0.06, 0.1, emis(0xffd9a0, 2.5), 2.2, 1.14, -2.25, g);
  const dl = new THREE.PointLight(0xffd29a, 1.5, 2, 1.5); dl.position.set(2.15, 1.05, -2.15); g.add(dl);
  const pot = (x, z, s, y0 = 0) => { const pg = new THREE.Group(); pg.position.set(x, y0, z); g.add(pg); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.12 * s, 0.32 * s, 16), std(0xd8cdbb, 0.7)); p.position.y = 0.16 * s; p.castShadow = true; pg.add(p);
    for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 10, 8), std(i % 2 ? 0x2f6b3a : 0x3f8a4a, 0.85)); l.scale.set(1, 1.6, 0.4); const a = i / 6 * 7; l.position.set(Math.cos(a) * 0.12 * s, 0.5 * s + rnd(i) * 0.25 * s, Math.sin(a) * 0.12 * s); l.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6); l.castShadow = true; pg.add(l); } };
  pot(0.82, -2.15, 2.0); pot(-2.72, -0.1, 1.3); pot(1.22, -2.25, 0.45, 0.765);
  box(0.22, 0.015, 0.3, std(0x1d2a3a, 0.8), 2.0, 0.775, -1.95, g);
  // bookcase
  const bc = std(0x6e5038, 0.6); const bx = 2.85, bz = -2.25; box(0.5, 2.3, 0.04, bc, bx, 1.15, bz - 0.17, g); for (const sx of [-0.24, 0.24]) box(0.03, 2.3, 0.36, bc, bx + sx, 1.15, bz, g);
  const bcol = [0xb33a3a, 0x2f5d8a, 0xd8c7a0, 0x3d6b4f, 0x222222, 0x8a5a2b, 0xe0e0e0, 0xc9a227];
  for (let r = 0; r < 5; r++) { box(0.48, 0.03, 0.36, bc, bx, 0.05 + r * 0.46, bz, g); for (let i = 0; i < 8; i++) { const h = 0.26 + rnd(r * 9 + i) * 0.1; box(0.045, h, 0.24, std(bcol[(i + r) % 8], 0.8), bx - 0.19 + i * 0.054, 0.065 + r * 0.46 + h / 2, bz + 0.02, g); } }
  // wall art over sofa
  box(1.26, 0.76, 0.03, std(0x1d1d1d, 0.5), -2.985, 1.62, 1.15, g).rotation.y = Math.PI / 2; plane(1.2, 0.7, std(0xffffff, 0.8, 0, { map: artTex }), -2.965, 1.62, 1.15, Math.PI / 2, g);
  // kitchen island
  box(1.3, 0.86, 0.62, std(0xf0ece4, 0.6), 1.85, 0.43, 0.9, g); box(1.38, 0.05, 0.7, std(0xa77b52, 0.4), 1.85, 0.885, 0.9, g);
  box(0.5, 0.012, 0.4, std(0x0d0d0d, 0.2, 0.3), 1.45, 0.913, 0.9, g);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.05, 20), std(0x2a2a2a, 0.3, 0.7)); pan.position.set(...PAN); pan.castShadow = true; g.add(pan); box(0.2, 0.015, 0.03, std(0x222222, 0.4), PAN[0] + 0.23, PAN[1] + 0.01, PAN[2], g);
  box(0.3, 0.02, 0.2, std(0xc8a070, 0.6), 2.3, 0.92, 0.95, g); for (const [c, dx] of [[0xd8322f, -0.06], [0x3fa34d, 0.03], [0xf0a030, 0.1]]) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), std(c, 0.6)); v.position.set(2.3 + dx, 0.95, 0.95); g.add(v); }
  for (const x of [1.5, 2.2]) { box(0.01, 0.9, 0.01, std(0x111111), x, 2.5, 0.9, g); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 20, 1, true), std(0x1d1d1d, 0.5, 0.4, { side: THREE.DoubleSide })); sh.position.set(x, 2.0, 0.9); g.add(sh); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), emis(0xffe2b0, 1.5)); b.position.set(x, 1.93, 0.9); g.add(b); const l = new THREE.PointLight(0xffd8a0, 1.1, 3, 1.6); l.position.set(x, 1.85, 0.9); g.add(l); }
}

const D1 = 12, D2 = 44, SEG = 1.6, ME = 36, LP = 36.4;
const GREEN = '#3ddc84';
const youFat = 0.3; setBulk(you, 0); setBulk(him, 0);
// montage beats: [act, label, amount]
const YOU_B = [['sofa', 'FOOD DELIVERY', -34], ['bed', 'NEW SNEAKERS', -220], ['slouch', 'GAME SKINS', -90], ['sofa', 'FOOD DELIVERY', -29], ['bed', 'NEW HEADPHONES', -310], ['slouch', 'TAXI. AGAIN.', -45], ['sofa', 'FOOD DELIVERY', -38], ['bed', 'SUBSCRIPTIONS', -60], ['slouch', 'ENERGY DRINKS', -48], ['sofa', '"I DESERVE IT"', -150],
  ['bed', 'FOOD DELIVERY', -33], ['slouch', 'BUY NOW, PAY LATER', -200], ['sofa', 'LOOT BOXES', -75], ['bed', 'TAXI. AGAIN.', -42], ['slouch', 'FOOD DELIVERY', -36]];
const HIM_B = [['desk', 'SIDE HUSTLE', 150], ['read', 'FREE LIBRARY BOOK', 0], ['cook', 'COOKED, NOT DELIVERY', 0], ['desk', 'FREELANCE', 300], ['run', 'WALKED. NO TAXI.', 0], ['desk', 'SIDE HUSTLE', 150], ['read', 'LEARNED A SKILL', 0], ['desk', 'FREELANCE', 300], ['cook', 'MEAL PREP', 0], ['desk', 'SIDE HUSTLE', 150],
  ['read', 'FINANCE BOOK', 0], ['run', 'WALKED. NO TAXI.', 0], ['desk', 'FREELANCE', 300], ['cook', 'HOME COFFEE', 0], ['desk', 'SIDE HUSTLE', 150]];
const YOU_INTRO = [[0.6, 'PAYDAY!', 1000], [2.6, 'FOOD DELIVERY', -38], [4.6, 'NEW HOODIE', -70], [6.6, 'JUST ONE MORE SKIN', -25], [8.6, 'BUBBLE TEA', -9], [10.4, 'FOOD DELIVERY', -31]];
const HIM_INTRO = [[0.6, 'PAYDAY.', 1000], [2.6, 'SAVED 30%', 0], [4.6, 'MADE A BUDGET', 0], [6.6, 'COOKED, NOT DELIVERY', 0], [8.6, 'SIDE HUSTLE', 150], [10.4, 'READ 20 PAGES', 0]];
function events(intro, beats) { const ev = intro.map(([t, l, a]) => ({ t, l, a })); beats.forEach(([act, l, a], i) => ev.push({ t: D1 + i * SEG, l, a, act })); return ev; }
const EV_Y = events(YOU_INTRO, YOU_B), EV_H = events(HIM_INTRO, HIM_B); EV_H.push({ t: 38.4, l: 'NEW CLIENT', a: 500 });
const balAt = (ev, t) => ev.reduce((s, e) => s + (t >= e.t + 0.15 ? e.a : 0), 0);
const lastEv = (ev, t) => { let r = null; for (const e of ev) if (t >= e.t) r = e; return r; };
const money = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
const dayNum = t => t < D1 ? 1 : t < ME ? Math.max(1, Math.round(1 + 29 * prog(t, D1, ME - 0.2))) : 30;
let popsY = [], popsH = [];

function topScene(t) { // YOU
  const R = roomA; const ch = you; resetChar(ch); setItems(R, t < D1 ? 0.05 : clamp(prog(t, D1, ME) * 0.9 + 0.05)); ch.fat = youFat * prog(t, D1, D2); ch.tag = 'YOU'; ch.tagCol = '#fff';
  const ping = [0.6, 2.0, 3.4].some(c => t >= c && t < c + 0.5); R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = camWide, cap = null;
  if (t < 6) { setTod(R, 'evening'); sitSofa(ch, breathe(SOFA_PHONE, t, 0.6)); ch.phoneOn = true; cam = { cp: lerp3([1.3, 2.2, 3.6], [0.8, 1.9, 3.1], prog(t, 0, 6)), look: [-2.2, 0.75, 1.1], fov: 44 }; }
  else if (t < D1) { setTod(R, 'dark'); lieInBed(ch, breathe(LIE_PHONE, t, 0.4)); ch.phoneOn = true; cam = { cp: lerp3([0.6, 1.8, 0.4], [0.2, 1.55, -0.2], prog(t, 6, 12)), look: [-1.9, 0.72, -1.4], fov: 42 }; }
  else if (t < ME) { const seg = Math.min(14, Math.floor((t - D1) / SEG)), lt = (t - D1) - seg * SEG; const act = YOU_B[seg][0]; setTod(R, seg % 2 ? 'evening' : 'dark');
    if (act === 'sofa') { sitSofa(ch, breathe(SOFA_PHONE, t)); ch.phoneOn = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; }
    else if (act === 'slouch') { sitSofa(ch, breathe(SOFA_SLOUCH, t)); ch.phoneOn = true; cam = camDrift(camWide, t); }
    else { lieInBed(ch, LIE_PHONE); ch.phoneOn = true; cam = { cp: [0.5, 1.7, 0.3], look: [-1.9, 0.7, -1.4], fov: 44 }; }
    cam = { ...cam, cp: [cam.cp[0] - lt * 0.1, cam.cp[1], cam.cp[2] - lt * 0.1] }; }
  else { setTod(R, 'dark'); sitSofa(ch, breathe(mixPose(SOFA_PHONE, SOFA_SLOUCH, ease(prog(t, 37.5, 38.5))), t, 0.4)); ch.phoneOn = true; cam = { cp: lerp3([1.2, 2.2, 3.6], [0.2, 1.6, 2.6], ease(prog(t, ME, 43.8))), look: [-2.3, 0.8, 1.1], fov: 44 }; }
  const e = lastEv(EV_Y, t); if (t < ME && e) cap = { s: e.l, a: 1, pop: pulse(t, e.t, 0.25) };
  if (t >= LP) cap = t < 38.4 ? { s: 'CARD DECLINED', a: 1, pop: pulse(t, LP, 0.3), red: true } : { s: 'DECLINED. AGAIN.', a: 1, pop: pulse(t, 38.4, 0.3), red: true };
  return { R, cam, chars: [ch], cap, ping };
}
function botScene(t) { // HIM
  const R = roomB; R.table.visible = true; const ch = him; resetChar(ch); ch.cooking = false; setItems(R, t < D1 ? 0 : clamp(prog(t, D1, ME))); ch.fat = 0; ch.tag = TT ? null : 'HIM'; ch.tagCol = RED;
  R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = camWide, cap = null, inStreet = false;
  const deskType = () => { const ty = Math.sin(t * 18) * 0.12; sitDesk(ch, { ...DESK_T, aL: [0.75, 0.12, 0.95 + ty, 0], aR: [0.75, 0.12, 0.95 - ty, 0] }); R.screen.material.color.setHex(0xcfe2ff); R.screenLight.intensity = 1.2; };
  if (t < D1) { setTod(R, 'day', 'evening', prog(t, 2, 12), 1); const ia = t < 6 ? 'desk' : t < 8.4 ? 'cook' : t < 10.2 ? 'desk' : 'read';
    if (ia === 'desk') { deskType(); cam = { cp: lerp3([3.4, 2.0, 0.6], [3.0, 1.8, 0.1], prog(t, 0, 6)), look: [1.6, 0.85, -1.7], fov: 44 }; }
    else if (ia === 'cook') { const st = Math.sin(t * 7); applyPose(ch, breathe({ ...STAND, lean: 0.12, head: 0.35, aR: [0.95, 0.05, 0.85 + 0.25 * st, 0], aL: [0.75, 0.2, 1.15, 0] }, t)); standAt(ch, [0.82, 0, 0.9], [1, 0, 0]); ch.cooking = true; cam = { cp: [1.9, 2.0, 4.4], look: [1.15, 0.85, 0.7], fov: 44 }; }
    else { sitSofa(ch, breathe(READ, t, 0.5)); ch.book = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; } }
  else if (t < ME) { const seg = Math.min(14, Math.floor((t - D1) / SEG)), lt = (t - D1) - seg * SEG; const act = HIM_B[seg][0]; setTod(R, seg % 2 ? 'dawn' : 'day', 'day', 0, 1);
    if (act === 'desk') { deskType(); cam = { cp: [3.3, 1.9, 0.4], look: [1.6, 0.85, -1.7], fov: 44 }; }
    else if (act === 'read') { sitSofa(ch, breathe(READ, t, 0.5)); ch.book = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; }
    else if (act === 'cook') { const st = Math.sin(t * 7); applyPose(ch, breathe({ ...STAND, lean: 0.12, head: 0.35, aR: [0.95, 0.05, 0.85 + 0.25 * st, 0], aL: [0.75, 0.2, 1.15, 0] }, t)); standAt(ch, [0.82, 0, 0.9], [1, 0, 0]); ch.cooking = true; cam = { cp: [1.9, 2.0, 4.4], look: [1.15, 0.85, 0.7], fov: 44 }; }
    else { inStreet = true; applyPose(ch, gaitPose(t * 9, false)); standAt(ch, [SX, 0.08, -0.4], [1, 0, 0]); scroll.position.x = SX - 20 - ((t - 5) * 2.5) % 27; cam = { cp: [SX + 0.4, 0.9, 3.4], look: [SX + 0.2, 1.35, -0.4], fov: 44 }; }
    if (!inStreet) cam = { ...cam, cp: [cam.cp[0] - lt * 0.1, cam.cp[1], cam.cp[2] - lt * 0.1] }; }
  else { setTod(R, 'dawn', 'day', prog(t, ME, 42), 1); deskType(); cam = { cp: lerp3([3.4, 2.0, 0.6], [2.9, 1.7, -0.1], ease(prog(t, ME, 43.8))), look: [1.6, 0.85, -1.7], fov: 44 }; }
  const e = lastEv(EV_H, t); if (t < ME && e) cap = { s: e.l, a: 1, pop: pulse(t, e.t, 0.25) };
  if (t >= LP) cap = t < 38.4 ? { s: 'STILL BUILDING', a: prog(t, LP, LP + 0.3) } : { s: 'NEW CLIENT', a: 1, pop: pulse(t, 38.4, 0.25) };
  return { R, cam, chars: [ch], cap, inStreet };
}
function fullScene(t) { // 23-30 one room, both
  const R = roomB; setTod(R, 'day', 'day', 0, 1); setItems(R, 1); R.table.visible = false;
  R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  resetChar(you); resetChar(him); you.fat = youFat;
  const up = ease(prog(t, 54.0, 55.4));
  if (up <= 0) { sitSofa(you, breathe(mixPose(SOFA_SLOUCH, { ...SOFA_PHONE, head: 0.05, aR: [0.2, 0.1, 0.3, 0] }, ease(prog(t, 44.6, 46))), t, 0.5)); you.phoneOn = t < 50.5; }
  else { applyPose(you, mixPose({ ...SIT, head: -0.05 }, STAND, up)); orient(you, [1, 0, 0]); pelvisAt(you, [lerp(SOFA.pel[0], -2.3, up), lerp(SOFA.pel[1], 0.47, up), lerp(SOFA.pel[2], 1.15, up)]); }
  const reach = ease(prog(t, 52.5, 53.5)) * (1 - ease(prog(t, 55.4, 56.2)));
  applyPose(him, breathe(mixPose(STAND, REACH_OUT, reach), t)); standAt(him, [-1.38, 0, 1.2], [-1, 0, 0.05]);
  you.tag = 'YOU · TODAY'; you.tagCol = '#ffffff';
  const sw = prog(t, 44.3, 44.45); him.tag = sw < 1 ? (rnd(Math.floor(t * 30)) > 0.5 ? 'HIM' : 'YOU') : 'YOU · +1 YEAR'; him.tagCol = RED; him.tagLift = 0.22;
  const c = ease(prog(t, 44, 47)), c2 = ease(prog(t, 50, 59.5));
  const cam = { cp: lerp3(lerp3([-1.4, 2.3, 6.2], [-1.75, 1.6, 4.8], c), [-1.9, 1.4, 4.5], c2), look: lerp3([-1.85, 0.95, 1.0], [-1.9, 0.95, 1.15], c2), fov: lerp(52, 50, c2) };
  return { R, cam, chars: [you, him] };
}
function renderPass(S, offY, hh, t, after) {
  roomA.g.visible = S.R === roomA && !S.inStreet; roomB.g.visible = S.R === roomB && !S.inStreet; street.visible = !!S.inStreet;
  you.root.visible = S.chars.includes(you); him.root.visible = S.chars.includes(him);
  scene.background.setHex(S.inStreet ? 0x2a2436 : 0x060607); scene.fog.color.copy(scene.background); scene.fog.density = S.inStreet ? 0.012 : 0.02;
  ensureSize(hh); camera.fov = S.cam.fov; camera.updateProjectionMatrix();
  const shk = 0.04 * pulse(t, D2, 0.35) + 0.03 * pulse(t, LP, 0.3) + 0.03 * pulse(t, 38.4, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
  composer.render();
  octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  if (S.ping && !S.inStreet) drawPing(S, t);
  drawSticks(S.chars, S.R, t);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.3, W / 2, offY + hh / 2, hh * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  if (S.chars.includes(him) && him.cooking) steam(t);
  if (after) after();
  octx.restore();
}
function drawPing(S, t) { }
function steam(t) { const q = scrW(PAN[0], PAN[1] + 0.05, PAN[2]); const k = HH / 6; octx.save(); octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 6; octx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; octx.globalAlpha = Math.sin(ph * Math.PI) * 0.8; octx.beginPath(); const x0 = q.x + (i - 1) * 0.08 * k; for (let j = 0; j <= 10; j++) { const y = q.y - (ph * 0.3 + j * 0.05) * k; const x = x0 + Math.sin(j * 0.9 + t * 4 + i) * 0.03 * k; j ? octx.lineTo(x, y) : octx.moveTo(x, y); } octx.stroke(); } octx.restore(); }
// ---------- 2D money fx ----------
function moneyPops(ev, ch, t, offY, hh) { if (CLEAN) return; for (const e of ev) { const d = t - e.t; if (d < 0 || d > 1.1 || !e.a) continue; const q = scr(ch.neck, 0, 0.3, 0); const pos = e.a > 0;
    const a = prog(d, 0, 0.08) * (1 - prog(d, 0.8, 1.1)); const s = lerp(1.5, 1, easeOut(prog(d, 0, 0.2)));
    octx.save(); octx.translate(clamp(q.x + 190, 200, W - 260), clamp(q.y - 40 - d * 90, offY + 150, offY + hh - 120)); octx.scale(s, s);
    text((pos ? '+' : '') + money(e.a), 0, 0, 64, 900, pos ? GREEN : RED, 1, a, 'center', pos ? 'rgba(61,220,132,.8)' : 'rgba(255,42,61,.85)'); octx.restore(); } }
function balance(label, v, y, col, alpha, pop) { if (alpha <= 0 || CLEAN) return; octx.save(); octx.globalAlpha = alpha; const x = TT ? 270 : 300; octx.translate(x, y); const s = 1 + 0.2 * pop; octx.scale(s, s);
  octx.font = `700 22px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'left'; octx.textBaseline = 'middle'; octx.fillStyle = 'rgba(255,255,255,.6)'; octx.fillText(label, 0, -22);
  octx.font = `900 44px ${FONT}`; octx.letterSpacing = '1px'; octx.shadowColor = 'rgba(0,0,0,.9)'; octx.shadowBlur = 14; octx.fillStyle = col; octx.fillText(money(v), 0, 16); octx.restore(); }
function captionC(c, y) { if (!c || c.a <= 0) return; const sc = 1 + 0.25 * (c.pop || 0); octx.save(); octx.translate(W / 2, y); octx.scale(sc, sc); text(c.s, 0, 0, 46, 900, c.red ? RED : '#fff', 4, c.a, 'center', c.red ? REDA(.9) : null); octx.restore(); }
function declined(t) { const d = t - LP; if (d < 0) return; const fl = Math.floor(t * 4) % 2 ? 0.12 : 0.04; overlay(RED, fl * (t < D2 ? 1 : 0), 0, HALF); }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const A = topScene(t), B = botScene(t);
    renderPass(A, 0, HALF, t, () => moneyPops(EV_Y, you, t, 0, HALF)); renderPass(B, HALF, HALF, t, () => { if (!B.inStreet) moneyPops(EV_H, him, t, HALF, HALF); else moneyPops(EV_H, him, t, HALF, HALF); });
    if (t < 0.5) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, HALF * (1 - easeOut(prog(t, 0, 0.5)))); octx.fillRect(0, H - HALF * (1 - easeOut(prog(t, 0, 0.5))), W, HALF); }
    declined(t);
    const band = 230 * ease(prog(t, 40.4, 40.9)) * (1 - ease(prog(t, 43.5, 43.78)));
    const tagA = prog(t, 0.3, 0.6);
    if (!CLEAN) { octx.save(); octx.globalAlpha = tagA; halfTag('YOU', TT ? 190 : 70, false); halfTag('HIM', HALF + 115, true); octx.restore();
      const by = balAt(EV_Y, t), bh = balAt(EV_H, t); const ey = lastEv(EV_Y, t), eh = lastEv(EV_H, t);
      balance('BALANCE', by, TT ? 190 : 70, by < 0 ? RED : by < 300 ? '#ffb45a' : '#fff', tagA, ey ? pulse(t, ey.t + 0.15, 0.2) : 0);
      balance('BALANCE', bh, HALF + 115, GREEN, tagA, eh ? pulse(t, eh.t + 0.15, 0.2) : 0);
      captionC(A.cap, HALF - 90); captionC(B.cap, TT ? HALF + 250 : H - 90); }
    let punch = 0; if (t >= D1 && t < ME) punch = Math.exp(-((t - D1) % SEG) * 12); overlay('#fff', 0.08 * punch);
    seam(t, band);
    if (!CLEAN) { if (t < 40.4) pill(t < D1 ? 'PAYDAY' : `DAY ${dayNum(t)}`, t < D1 || dayNum(t) >= 30, prog(t, 0.2, 0.5), 1 + 0.1 * pulse(t, 0.3, 0.3) + 0.06 * punch);
      else { const bo = 1 - prog(t, 43.35, 43.55); const s1 = prog(t, 40.8, 41.1) * bo, s2 = prog(t, 41.8, 42.1) * bo; text('Same paycheck.', W / 2, HALF - 40, 62, 800, '#fff', 1, s1); text('Different choices.', W / 2, HALF + 45, 62, 800, RED, 1, s2, 'center', REDA(.9)); } }
    cracks2(t);
  } else {
    const S = fullScene(t); renderPass(S, 0, H, t);
    if (!CLEAN) { const a1 = prog(t, 44.4, 44.6) * (1 - prog(t, 48.6, 49)), a2 = prog(t, 49.3, 49.5) * (1 - prog(t, 54.6, 55));
      octx.save(); const sc = 1 + 0.12 * pulse(t, 44.4, 0.3); octx.translate(W / 2, 360); octx.scale(sc, sc); text("He didn't earn more.", 0, 0, 66, 800, '#fff', 1, a1); octx.restore();
      text('He just', W / 2, 320, 70, 800, '#fff', 1, a2); text('kept more.', W / 2, 410, 92, 900, RED, 2, a2, 'center', REDA(.95)); }
    const al = prog(t, 56.4, 56.55); if (al > 0) { overlay(RED, 0.3 * pulse(t, 56.4, 0.4)); if (!CLEAN) pill('DAY 1', true, al, 1.5 + 0.06 * Math.sin(t * 30), 360); }
  }
  overlay('#fff', 0.9 * pulse(t, D2, 0.3) + 0.3 * pulse(t, D1, 0.2));
  overlay('#000', prog(t, 59.2, 60));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
function cracks2(t) { const f = prog(t, 42.4, 43.78); if (f <= 0) return; const n = Math.floor(2 + f * 10);
  octx.save(); octx.strokeStyle = '#fff'; octx.shadowColor = 'rgba(255,255,255,.9)'; octx.shadowBlur = 20; octx.lineCap = 'round';
  for (let i = 0; i < n; i++) { let x = W / 2 + (rnd(i) - 0.5) * 120, y = HALF; const dir = rnd(i + 3) > 0.5 ? 1 : -1; const len = 80 + rnd(i + 7) * 420 * f; octx.lineWidth = 2 + 4 * (1 - i / 12); octx.beginPath(); octx.moveTo(x, y);
    let a = (rnd(i + 11) - 0.5) * 2.6 + (dir > 0 ? Math.PI / 2 : -Math.PI / 2); for (let s = 0; s < 6; s++) { a += (rnd(i * 13 + s) - 0.5) * 0.9; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; octx.lineTo(x, y); } octx.stroke(); }
  octx.restore(); }
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
