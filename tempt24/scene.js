// ================= 7 TEMPTATIONS — DISCIPLINE climbs a dark stone staircase; on each landing a glowing temptation pops up.
// He refuses every one in a different way (swipe, kick, stop-palm, crossed arms, unplug, break free, barge through). Top: golden door. 24 s =================
renderer.toneMappingExposure = 1.3; const BLOOMK = 0.8; camera.far = 200; camera.updateProjectionMatrix();
const TEND = 24, STW = 0.72, STH = 0.36, NS = 24, SWD = 3.4, TOPX = NS * STW, TOPY = NS * STH, HZ = -0.35, OZ = 0.85, CS7 = 1.25;
const TS = [0, 1, 2, 3, 4, 5, 6].map(i => 1.6 + 2.3 * i), SS = TS.map((_, i) => 2 + 3 * i);
const T_DOOR = 19.4, T_VIC = 20.3;
hero.root.visible = false;
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.35) / 0.3))); };
const yLin = x => clamp(x / STW, 0, NS) * STH;
// ---------- sky / fog ----------
const SKY7 = canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05040a'); gr.addColorStop(0.45, '#0b0a16'); gr.addColorStop(1, '#120a10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.4})`; g.fillRect(Math.random() * w, Math.random() * h * 0.8, 1, 1); } });
scene.background = SKY7; scene.fog = new THREE.FogExp2(0x07060c, 0.04);
// ---------- stairs ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#4a4a56'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.25); cracks(g, w, h, 5, 'rgba(0,0,0,.4)'); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 4, h); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT });
const STEPS = [];
for (let i = 1; i <= NS; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(STW + 0.02, 0.9, SWD), stoneM); b.position.set((i - 0.5) * STW, i * STH - 0.45, 0); b.castShadow = b.receiveShadow = true; scene.add(b);
  const em = new THREE.MeshBasicMaterial({ color: 0x4fe3ea, transparent: true, opacity: 0, toneMapped: false }); const e = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, SWD), em); e.position.set((i - 1) * STW + 0.02, i * STH - 0.015, 0); scene.add(e); STEPS[i] = { em }; }
{ const b = new THREE.Mesh(new THREE.BoxGeometry(8, 0.9, SWD + 2), stoneM); b.position.set(-4, -0.45, 0); b.receiveShadow = true; scene.add(b);
  const tp = new THREE.Mesh(new THREE.BoxGeometry(9, 0.9, SWD + 2.4), stoneM); tp.position.set(TOPX + 4.5, TOPY - 0.45, 0); tp.receiveShadow = true; scene.add(tp); }
// lantern posts on the back edge
const lampM = EM(0xffc27a, 3.2), poleM = MET(0x1e1f25, 0.5, 0.6); const LANT = [];
for (const i of [2, 6, 10, 14, 18, 22]) { const x = (i - 0.5) * STW, y = i * STH, z = -SWD / 2 + 0.18; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.7, 8), poleM); p.position.set(x, y + 0.85, z); p.castShadow = true; scene.add(p);
  const cage = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), MET(0x2a2420, 0.5, 0.7)); cage.position.set(x, y + 1.8, z); scene.add(cage); const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.14), lampM); b.position.set(x, y + 1.8, z); scene.add(b);
  const L = new THREE.PointLight(0xffb870, 3.5, 4.5, 1.6); L.position.set(x, y + 1.7, z + 0.3); scene.add(L); LANT.push(L); }
const hemi = new THREE.HemisphereLight(0x8890c0, 0x100808, 0.8); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xdfe6ff, 1.7); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const heroL = new THREE.PointLight(0x7fe8ee, 2.2, 3.5, 1.6); scene.add(heroL);
// ---------- golden door at the top ----------
const DOORX = TOPX + 3.0, DOORZ = -0.4, DOORW = 1.3, DOORH = 2.3;
const goldM = std(0xffc24a, 0.3, 0.85, { emissive: 0xffa21e, emissiveIntensity: 0.55 });
const DOOR = new THREE.Group(); DOOR.position.set(DOORX, TOPY, DOORZ); DOOR.rotation.y = -0.9; scene.add(DOOR);
for (const sx of [-1, 1]) box(0.14, DOORH + 0.2, 0.2, goldM, sx * (DOORW / 2 + 0.07), (DOORH + 0.2) / 2, 0, DOOR);
box(DOORW + 0.4, 0.18, 0.22, goldM, 0, DOORH + 0.25, 0, DOOR);
const lightPlM = new THREE.MeshBasicMaterial({ color: 0xfff0c8, toneMapped: false, transparent: true, opacity: 0.25 }); const lightPl = new THREE.Mesh(new THREE.PlaneGeometry(DOORW, DOORH), lightPlM); lightPl.position.set(0, DOORH / 2, -0.04); DOOR.add(lightPl);
const leafT = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#c8902c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffe08a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h * 0.42); g.strokeRect(14, h * 0.5, w - 28, h * 0.44); g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(w - 22, h * 0.5, 7, 0, 7); g.fill(); });
const leafM = std(0xffffff, 0.35, 0.8, { map: leafT, emissive: 0xffa21e, emissiveIntensity: 0.35 });
const LEAF = []; for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * DOORW / 2, 0, 0); DOOR.add(piv); const m = new THREE.Mesh(new THREE.BoxGeometry(DOORW / 2, DOORH, 0.05), leafM); m.position.set(-sx * DOORW / 4, DOORH / 2, 0); m.scale.x = sx; m.castShadow = true; piv.add(m); LEAF.push({ piv, sx }); }
const doorL = new THREE.PointLight(0xffd890, 3, 9, 1.4); scene.add(doorL); const doorW = new THREE.Vector3(); DOOR.updateMatrixWorld(true); DOOR.localToWorld(doorW.set(0, DOORH / 2, 0.6)); doorL.position.copy(doorW);
// ---------- temptations ----------
const scrTex = (w, h, f) => canvasTex(w, h, f);
const phoneScr = scrTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff4fa0'); gr.addColorStop(1, '#7a2cff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '700 26px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('9:41', w / 2, 46);
  g.fillStyle = '#ff2a52'; g.beginPath(); g.arc(w / 2, 220, 92, 0, 7); g.fill(); g.fillStyle = '#fff'; const hx = w / 2, hy = 222; g.beginPath(); g.moveTo(hx, hy + 40); g.bezierCurveTo(hx - 70, hy - 5, hx - 35, hy - 60, hx, hy - 25); g.bezierCurveTo(hx + 35, hy - 60, hx + 70, hy - 5, hx, hy + 40); g.fill();
  g.font = '900 96px Inter, sans-serif'; g.fillText('99+', w / 2, 410); });
const clockScr = scrTex(128, 64, (g, w, h) => { g.fillStyle = '#100'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3030'; g.font = '900 46px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('5:00', w / 2, h / 2 + 2); });
const slotScr = (txt, col) => scrTex(256, 128, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a1a10'; g.lineWidth = 6; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * w / 3, 0); g.lineTo(i * w / 3, h); g.stroke(); }
  g.fillStyle = col; g.font = '900 92px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; txt.forEach((c, i) => g.fillText(c, (i + 0.5) * w / 3, h / 2 + 4)); });
const slot777 = slotScr(['7', '7', '7'], '#e0142c'), slotLose = slotScr(['7', '7', '✕'], '#e0142c');
const slotHead = scrTex(256, 64, (g, w, h) => { g.fillStyle = '#2a0010'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.font = '900 44px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JACKPOT', w / 2, h / 2 + 2); });
const tvPlay = scrTex(256, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a0a6a'); gr.addColorStop(0.5, '#a52cff'); gr.addColorStop(1, '#ff4f8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 8; i++) g.fillRect(0, h * 0.62 + i * 8, w, 3); g.fillStyle = '#fff'; g.font = '900 54px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PLAY?', w / 2, h * 0.38);
  g.beginPath(); g.moveTo(w / 2 - 16, h * 0.62); g.lineTo(w / 2 + 20, h * 0.75); g.lineTo(w / 2 - 16, h * 0.88); g.fill(); });
const tvOff = scrTex(256, 160, (g, w, h) => { g.fillStyle = '#050508'; g.fillRect(0, 0, w, h); });
const basicT = (map, op = 1) => new THREE.MeshBasicMaterial({ map, color: 0xb8b8b8, toneMapped: false, transparent: op < 1, opacity: op });
const pedM = MET(0x1a1a20, 0.4, 0.6);
function pedestal(g, col) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.14, 28), pedM); p.position.y = 0.07; p.castShadow = p.receiveShadow = true; g.add(p);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.015, 8, 40), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); r.rotation.x = Math.PI / 2; r.position.y = 0.14; g.add(r); }
const OBJ = [];
const OBJDEF = [
  { label: 'DISTRACTION', col: '#ff4fa0', h: 1.25 }, { label: 'COMFORT', col: '#5aa8ff', h: 0.95 }, { label: 'JUNK FOOD', col: '#ff9a2e', h: 1.05 },
  { label: 'EASY MONEY', col: '#ffd23a', h: 1.35 }, { label: 'GAMES', col: '#b06bff', h: 1.25 }, { label: 'PARTY', col: '#ff4fd8', h: 1.9 }, { label: 'DOUBT', col: '#b26bff', h: 3.0 }];
for (let i = 0; i < 7; i++) { const d = OBJDEF[i]; const os = SS[i] + 1; const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner); g.position.set(xOf(os), os * STH, OZ); scene.add(g);
  const col = new THREE.Color(d.col); const L = new THREE.PointLight(col, 0, 3.2, 1.5); L.position.set(0, 0.7, 0.3); g.add(L);
  const o = { i, g, inner, L, def: d, x: xOf(os), y: os * STH, z: OZ, tA: TS[i], tB: TS[i] + 1.62 }; OBJ.push(o);
  if (i === 0) { pedestal(inner, d.col); const ph = new THREE.Group(); ph.position.y = 0.72; ph.rotation.y = -0.5; inner.add(ph); box(0.46, 0.86, 0.06, MET(0x101014, 0.3, 0.7), 0, 0, 0, ph); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.41, 0.8), basicT(phoneScr)); s.position.z = 0.032; ph.add(s); o.part = ph; }
  if (i === 1) { const wd = std(0x7a5636, 0.8), wh = std(0xeef0f4, 0.9), bl = std(0x3a7ad8, 0.8); const bd = new THREE.Group(); bd.rotation.y = 0.15; inner.add(bd);
    box(0.56, 0.16, 1.05, wd, 0, 0.2, 0, bd); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, 0.14, 0.06, wd, sx * 0.24, 0.07, sz * 0.48, bd);
    box(0.56, 0.55, 0.07, wd, 0, 0.36, -0.52, bd); box(0.5, 0.1, 0.98, wh, 0, 0.32, 0, bd); box(0.36, 0.08, 0.2, wh, 0, 0.41, -0.36, bd); box(0.54, 0.06, 0.62, bl, 0, 0.39, 0.18, bd);
    const ck = new THREE.Group(); ck.position.set(0, 0.72, -0.52); bd.add(ck); box(0.24, 0.16, 0.1, MET(0xb01818, 0.4, 0.5), 0, 0, 0, ck); const cs = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), basicT(clockScr)); cs.position.z = 0.051; ck.add(cs);
    for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), MET(0xd0d0d8, 0.3, 0.8)); b.position.set(sx * 0.08, 0.1, 0); ck.add(b); } o.part = bd; o.clock = ck; }
  if (i === 2) { pedestal(inner, d.col); const bg = new THREE.Group(); bg.position.set(0, 0.5, 0); inner.add(bg); const bun = std(0xd8923a, 0.7), cyl = (r, h, m, y) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), m); c.position.y = y; c.castShadow = true; bg.add(c); return c; };
    cyl(0.2, 0.07, bun, -0.1); cyl(0.21, 0.06, std(0x4a2814, 0.8), -0.035); cyl(0.215, 0.02, std(0x4fbf3a, 0.7), 0.0); { const ch = box(0.4, 0.018, 0.4, std(0xffc62a, 0.6), 0, 0.012, 0, bg); ch.rotation.y = 0.7; } cyl(0.19, 0.03, std(0xe03a2a, 0.7), 0.035);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), bun); top.position.y = 0.05; top.scale.y = 0.75; bg.add(top);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.34, 20), std(0xd8202a, 0.6)); cup.position.set(0.18, 0.21, -0.18); inner.add(cup); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 20), std(0xf2f2f2, 0.6)); lid.position.set(0.18, 0.39, -0.18); inner.add(lid);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), std(0xffffff, 0.5)); st.position.set(0.2, 0.48, -0.18); st.rotation.z = -0.25; inner.add(st); o.part = bg; }
  if (i === 3) { const sm = new THREE.Group(); sm.rotation.y = -0.45; inner.add(sm); const red = MET(0xb0101e, 0.35, 0.6); box(0.62, 0.95, 0.42, red, 0, 0.475, 0, sm); box(0.66, 0.06, 0.46, goldM, 0, 0.98, 0, sm); box(0.66, 0.06, 0.46, goldM, 0, 0.03, 0, sm);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), basicT(slot777)); scr.position.set(0, 0.62, 0.212); sm.add(scr); const hd = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), basicT(slotHead)); hd.position.set(0, 1.12, 0.05); sm.add(hd); box(0.62, 0.2, 0.1, MET(0x2a0010, 0.4, 0.4), 0, 1.12, 0, sm);
    const lv = new THREE.Group(); lv.position.set(0.34, 0.6, 0); sm.add(lv); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), MET(0xcfcfd8, 0.3, 0.9)); st.position.y = 0.2; lv.add(st); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), std(0xff2030, 0.4)); kn.position.y = 0.42; lv.add(kn);
    o.part = sm; o.scr = scr; o.lever = lv; }
  if (i === 4) { const tv = new THREE.Group(); tv.rotation.y = -0.45; inner.add(tv); box(0.8, 0.32, 0.36, std(0x5a3a24, 0.8), 0, 0.16, 0, tv); box(0.06, 0.24, 0.06, MET(0x18181c, 0.4, 0.6), 0, 0.44, 0, tv); box(0.98, 0.6, 0.06, MET(0x101014, 0.35, 0.6), 0, 0.84, 0, tv);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.54), basicT(tvPlay)); scr.position.set(0, 0.84, 0.032); tv.add(scr);
    const pad = new THREE.Group(); pad.position.set(-0.1, 0.35, 0.1); pad.rotation.x = -0.5; tv.add(pad); box(0.24, 0.04, 0.12, MET(0xf0f0f4, 0.4, 0.2), 0, 0, 0, pad); for (const sx of [-1, 1]) { const g2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), MET(0xf0f0f4, 0.4, 0.2)); g2.position.set(sx * 0.1, -0.01, 0.03); g2.scale.set(1, 0.6, 1); pad.add(g2); }
    o.part = tv; o.scr = scr; }
}
const DOT = (i, t) => { const o = OBJ[i]; return t > o.tA && t < o.tB + 0.6; };
// ---------- characters + outfits ----------
const HERO = makeChar(false), F1 = makeChar(false), F2 = makeChar(false), DB = makeChar(false); ALL = [HERO, F1, F2, DB];
for (const c of ALL) { c.root.scale.setScalar(CS7); c.sz = CS7; setBulk(c, 0.1); }
function dressUp(c, o) { c.armDepth = true; c.torsoCol = o.top; c.sleeveCol = o.sl || o.top; c.sleeveCol2 = o.sl2 || o.sl || o.top; c.pantsCol = o.pants; c.pantsW = 1.22; c.shoeCol = o.shoe; c.o = o; c.dress = (P, k, ol) => drawDress(c, P, k, ol); }
dressUp(HERO, { top: '#3b4150', pants: '#1f222a', shoe: '#f4f6f8', hood: true, str: '#4fe3ea', hair: 'curly', band: '#3fd8de' });
dressUp(F1, { top: '#d02a3e', sl: '#f2f2f2', sl2: '#f2f2f2', pants: '#2e4f86', shoe: '#ffffff', jacket: true, hair: 'spikes', hat: '#ffd23a', shades: true });
dressUp(F2, { top: '#f2c230', pants: '#6a2cc8', shoe: '#ff4fa0', tee: true, hair: 'bun', hat: '#4fe3ea', shades: true });
HERO.glowCol = 'rgba(80,225,235,0.55)'; HERO.glowK = 0.4; F1.glowCol = F2.glowCol = 'rgba(255,80,210,0.45)';
DB.bodyCol = '#2c1744'; DB.shadeCol = '#1f0f33'; DB.olCol = '#0b0414'; DB.glowCol = 'rgba(170,90,255,0.75)'; DB.glowK = 0.6; DB.eyes = '#d79bff'; DB.armDepth = false;
const _fw = new THREE.Vector3(), _hw = new THREE.Vector3(), _cd = new THREE.Vector3();
function faceInfo(c, P, k) { _fw.set(1, 0, 0).applyQuaternion(c.root.quaternion); if (c.faceYaw) _fw.applyAxisAngle(UPV, c.faceYaw); _fw.y = 0; _fw.normalize();
  _hw.set(0, 0.17, 0); c.neck.localToWorld(_hw); _cd.copy(_hw).sub(camera.position).normalize(); const q = scrW(_hw.x + _fw.x * 0.3, _hw.y, _hw.z + _fw.z * 0.3); const pu = 0.3 * k / (c.sz || 1);
  c._side = clamp((q.x - P.head.x) / pu, -1, 1); c._away = _fw.dot(_cd); }
function drawDress(c, P, k, ol) { faceInfo(c, P, k); const o = c.o, N = P.neck, Pv = P.pel; const dx = Pv.x - N.x, dy = Pv.y - N.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const at = (tt, of) => [N.x + ux * len * tt + nx * of, N.y + uy * len * tt + ny * of];
  const sd = c._side, front = c._away < 0.3; octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  if (o.hood) { const r = 0.165 * k; const hx = N.x - sd * r * 0.55, hy = N.y - r * 0.15; octx.fillStyle = mixHex(o.top, '#000000', 0.18); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.beginPath(); octx.ellipse(hx, hy, r * (0.85 - 0.15 * Math.abs(sd)), r * 0.55, -sd * 0.3, 0, 7); octx.stroke(); octx.fill(); }
  if (front) { const hw = 0.035 * k * (1 - 0.6 * Math.abs(sd)), sh = sd * 0.03 * k;
    if (o.hood) { octx.strokeStyle = o.str; octx.lineWidth = 0.014 * k; for (const sg of [-1, 1]) { const a = at(0.04, sh + sg * hw), b = at(0.3, sh + sg * hw * 1.2); octx.beginPath(); octx.moveTo(...a); octx.lineTo(...b); octx.stroke(); octx.fillStyle = o.str; octx.beginPath(); octx.arc(b[0], b[1], 0.012 * k, 0, 7); octx.fill(); }
      octx.strokeStyle = 'rgba(0,0,0,.45)'; octx.lineWidth = 0.012 * k; const pw = 0.09 * k * (1 - 0.4 * Math.abs(sd)); octx.beginPath(); octx.moveTo(...at(0.62, sh - pw)); octx.lineTo(...at(0.6, sh + pw)); octx.lineTo(...at(0.88, sh + pw * 1.1)); octx.lineTo(...at(0.88, sh - pw * 1.1)); octx.closePath(); octx.stroke(); }
    if (o.jacket) { octx.strokeStyle = '#f2f2f2'; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(...at(0.02, sh)); octx.lineTo(...at(0.95, sh)); octx.stroke(); octx.fillStyle = '#f2f2f2'; octx.font = `900 ${Math.round(0.11 * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; const [lx, ly] = at(0.35, sh + 0.07 * k * Math.sign(sd || 1)); octx.fillText('P', lx, ly); }
    if (o.tee) { octx.strokeStyle = 'rgba(0,0,0,.5)'; octx.lineWidth = 0.014 * k; octx.beginPath(); octx.moveTo(...at(0.0, sh - 0.05 * k)); octx.quadraticCurveTo(...at(0.12, sh), ...at(0.0, sh + 0.05 * k)); octx.stroke(); octx.fillStyle = '#ff4fa0'; octx.font = `900 ${Math.round(0.09 * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; const [lx, ly] = at(0.42, sh); octx.fillText('★', lx, ly); }
    if (c.chain > 0.01) { octx.globalAlpha = c.chain; octx.strokeStyle = '#ffd24a'; octx.shadowColor = '#ffc040'; octx.shadowBlur = 0.15 * k; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(...at(0.02, sh - 0.07 * k)); octx.quadraticCurveTo(...at(0.42, sh), ...at(0.02, sh + 0.07 * k)); octx.stroke(); octx.fillStyle = '#ffe07a'; const [mx, my] = at(0.3, sh); octx.beginPath(); octx.arc(mx, my, 0.03 * k, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.globalAlpha = 1; } }
  octx.restore(); }
const HAIRC = '#1b1520', HAIRH = '#3c3046';
function drawHair(c, P, r, ol) { const o = c.o; if (!o || !o.hair) return; const H0 = P.head, x = H0.x, y = H0.y, sd = c._side || 0, away = c._away > 0.55, t = T_; octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round';
  // scalp cover (front hairline high, back lower)
  const yF = -0.36, yB = away ? 0.55 : -0.36 + 0.55 * Math.abs(sd); const yL = sd > 0 ? yB : (sd < 0 ? yF : yF), yR = sd > 0 ? yF : (sd < 0 ? yB : yF);
  const cover = () => { octx.save(); octx.beginPath(); octx.arc(x, y, r + ol * 0.2, 0, 7); octx.clip(); octx.beginPath(); octx.moveTo(x - r * 1.3, y + yL * r); octx.quadraticCurveTo(x, y + Math.min(yL, yR) * r - r * 0.12, x + r * 1.3, y + yR * r); octx.lineTo(x + r * 1.3, y - r * 1.4); octx.lineTo(x - r * 1.3, y - r * 1.4); octx.closePath(); octx.fillStyle = HAIRC; octx.fill(); octx.restore(); };
  if (o.hair === 'curly') { const B = []; for (let j = 0; j < 11; j++) { const a = Math.PI + 0.12 + (Math.PI - 0.24) * j / 10; B.push([x + Math.cos(a) * r * 0.92 - sd * r * 0.08, y + Math.sin(a) * r * 0.9 - r * 0.06, r * (0.22 + 0.04 * rnd(j + 3))]); }
    B.push([x - r * 0.3 - sd * r * 0.1, y - r * 1.02, r * 0.24], [x + r * 0.3 - sd * r * 0.1, y - r * 1.02, r * 0.24], [x - sd * r * 0.1, y - r * 1.1, r * 0.24]);
    octx.fillStyle = DARK; for (const [bx2, by, br] of B) { octx.beginPath(); octx.arc(bx2, by, br + ol, 0, 7); octx.fill(); } octx.fillStyle = HAIRC; for (const [bx2, by, br] of B) { octx.beginPath(); octx.arc(bx2, by, br, 0, 7); octx.fill(); }
    cover(); octx.strokeStyle = HAIRH; octx.lineWidth = r * 0.06; for (const [bx2, by, br] of B) { octx.beginPath(); octx.arc(bx2, by, br * 0.55, Math.PI * 1.1, Math.PI * 1.7); octx.stroke(); } }
  if (o.hair === 'spikes') { const pts = []; const n = 9; for (let j = 0; j <= n; j++) { const a = Math.PI + 0.2 + (Math.PI - 0.4) * j / n; const rr = j % 2 ? r * 1.48 : r * 0.98; pts.push([x + Math.cos(a) * rr - sd * r * 0.15 * (j % 2), y + Math.sin(a) * rr - (j % 2 ? r * 0.08 : 0)]); }
    octx.fillStyle = '#e8a12a'; octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.beginPath(); octx.moveTo(...pts[0]); for (const p of pts) octx.lineTo(...p); octx.closePath(); octx.stroke(); octx.fill(); octx.save(); octx.beginPath(); octx.arc(x, y, r + ol * 0.2, 0, 7); octx.clip(); octx.fillStyle = '#e8a12a'; octx.fillRect(x - r * 1.2, y - r * 1.3, r * 2.4, r * 0.95); octx.restore(); }
  if (o.hair === 'bun') { octx.fillStyle = DARK; octx.beginPath(); octx.arc(x - sd * r * 0.55, y - r * 0.95, r * 0.42 + ol, 0, 7); octx.fill(); octx.fillStyle = '#5a2a14'; octx.beginPath(); octx.arc(x - sd * r * 0.55, y - r * 0.95, r * 0.42, 0, 7); octx.fill();
    octx.save(); octx.beginPath(); octx.arc(x, y, r + ol * 0.2, 0, 7); octx.clip(); octx.fillStyle = '#5a2a14'; octx.beginPath(); octx.moveTo(x - r * 1.3, y + (sd > 0 ? 0.3 : -0.3) * r); octx.quadraticCurveTo(x, y - r * 0.55, x + r * 1.3, y + (sd > 0 ? -0.3 : 0.3) * r); octx.lineTo(x + r * 1.3, y - r * 1.4); octx.lineTo(x - r * 1.3, y - r * 1.4); octx.fill(); octx.restore();
    octx.strokeStyle = '#7a3e20'; octx.lineWidth = r * 0.05; octx.beginPath(); octx.arc(x - sd * r * 0.55, y - r * 0.95, r * 0.25, 3.5, 5.5); octx.stroke(); }
  if (o.band) { octx.save(); octx.beginPath(); octx.arc(x, y, r + ol * 0.3, 0, 7); octx.clip(); octx.fillStyle = o.band; const by = y - r * (0.5 - 0.0); octx.fillRect(x - r * 1.5, by, r * 3, r * 0.16); octx.restore();
    if (Math.abs(sd) > 0.2 || away) { const bs = -(Math.sign(sd) || 1), ph = Math.sin(t * 7); octx.fillStyle = o.band; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.6; const bx0 = x + bs * r * 0.92, by0 = y - r * 0.4; octx.beginPath(); octx.moveTo(bx0, by0 - r * 0.08); octx.quadraticCurveTo(bx0 + bs * r * 0.4, by0 - r * 0.05 * ph, bx0 + bs * r * 0.7, by0 + r * (0.15 + 0.12 * ph)); octx.lineTo(bx0 + bs * r * 0.55, by0 + r * (0.3 + 0.12 * ph)); octx.quadraticCurveTo(bx0 + bs * r * 0.3, by0 + r * 0.15, bx0, by0 + r * 0.1); octx.closePath(); octx.fill(); octx.stroke(); } }
  octx.restore(); }
function drawFace(c, P, r, ol) { if (c._away > 0.5 || c.noFace) return; const H0 = P.head, sd = c._side, m = c.mood || 'calm'; const fx = H0.x + sd * r * 0.4, fy = H0.y + r * 0.08; const sp = r * 0.3 * (1 - 0.3 * Math.abs(sd));
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round'; const gx = c.gx === undefined ? sd : c.gx, gy = c.gy || 0;
  if (c.o && c.o.shades) { octx.fillStyle = '#0b0b0e'; const ey = fy - r * 0.1; octx.beginPath(); octx.roundRect(fx - sp - r * 0.24, ey - r * 0.16, r * 0.46, r * 0.32, r * 0.1); octx.roundRect(fx + sp - r * 0.22, ey - r * 0.16, r * 0.46, r * 0.32, r * 0.1); octx.fill(); octx.fillRect(fx - sp, ey - r * 0.08, sp * 2, r * 0.07);
    octx.fillStyle = 'rgba(255,255,255,.5)'; octx.fillRect(fx - sp - r * 0.14, ey - r * 0.1, r * 0.08, r * 0.06); octx.fillRect(fx + sp - r * 0.12, ey - r * 0.1, r * 0.08, r * 0.06); }
  else for (const e of [-1, 1]) { const far = e * (sd || 1) < 0 && Math.abs(sd) > 0.15; const wsc = far ? 1 - 0.4 * Math.abs(sd) : 1; const ex = fx + e * sp, ey = fy - r * 0.1; const rx = r * 0.15 * wsc, ry = r * 0.19 * (m === 'sleepy' ? 0.4 : m === 'det' || m === 'strain' ? 0.8 : 1);
    octx.fillStyle = '#ffffff'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.55; octx.beginPath(); octx.ellipse(ex, ey, rx, ry, 0, 0, 7); octx.fill(); octx.stroke();
    octx.save(); octx.beginPath(); octx.ellipse(ex, ey, rx, ry, 0, 0, 7); octx.clip(); octx.fillStyle = DARK; octx.beginPath(); octx.arc(ex + gx * rx * 0.45, ey + gy * ry * 0.4, r * 0.085, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(ex + gx * rx * 0.45 - r * 0.03, ey + gy * ry * 0.4 - r * 0.03, r * 0.025, 0, 7); octx.fill(); octx.restore();
    // brows
    const by = ey - ry - r * 0.08; const inner = m === 'det' || m === 'strain' ? r * 0.1 : m === 'tempt' || m === 'worry' ? -r * 0.07 : m === 'happy' ? -r * 0.04 : 0; const outer = m === 'tempt' ? r * 0.02 : 0;
    octx.strokeStyle = DARK; octx.lineWidth = r * 0.075; octx.beginPath(); octx.moveTo(ex + e * rx * 1.15, by + outer); octx.lineTo(ex - e * rx * 0.85, by + inner); octx.stroke(); }
  // mouth
  const mx = fx + sd * r * 0.05, my = fy + r * 0.42, mw = r * 0.22 * (1 - 0.3 * Math.abs(sd)); octx.strokeStyle = DARK; octx.lineWidth = r * 0.07;
  if (m === 'happy') { octx.fillStyle = DARK; octx.beginPath(); octx.moveTo(mx - mw * 1.3, my - r * 0.06); octx.quadraticCurveTo(mx, my + r * 0.3, mx + mw * 1.3, my - r * 0.06); octx.closePath(); octx.fill(); octx.fillStyle = '#fff'; octx.fillRect(mx - mw * 0.9, my - r * 0.04, mw * 1.8, r * 0.06); }
  else if (m === 'tempt') { octx.fillStyle = DARK; octx.beginPath(); octx.ellipse(mx, my, mw * 0.45, r * 0.08, 0, 0, 7); octx.fill(); }
  else if (m === 'strain') { octx.fillStyle = '#fff'; octx.beginPath(); octx.roundRect(mx - mw, my - r * 0.06, mw * 2, r * 0.12, r * 0.03); octx.fill(); octx.lineWidth = r * 0.04; octx.stroke(); octx.beginPath(); octx.moveTo(mx - mw, my); octx.lineTo(mx + mw, my); octx.stroke(); }
  else if (m === 'sleepy') { octx.beginPath(); octx.ellipse(mx, my, mw * 0.6, r * 0.12, 0, 0, 7); octx.fillStyle = DARK; octx.fill(); }
  else if (m === 'worry' || m === 'dizzy') { octx.beginPath(); octx.moveTo(mx - mw, my + r * 0.04); octx.quadraticCurveTo(mx, my - r * 0.08, mx + mw, my + r * 0.04); octx.stroke(); }
  else if (m === 'det') { octx.beginPath(); octx.moveTo(mx - mw, my); octx.quadraticCurveTo(mx, my + r * 0.02, mx + mw, my - r * 0.03); octx.stroke(); }
  else { octx.beginPath(); octx.moveTo(mx - mw * 0.8, my); octx.quadraticCurveTo(mx, my + r * 0.06, mx + mw * 0.8, my); octx.stroke(); }
  octx.restore(); }
function drawHat(c, P, r, ol) { const o = c.o; if (!o || !o.hat) return; const H0 = P.head, sd = c._side || 0; octx.save(); octx.translate(H0.x - sd * r * 0.2, H0.y - r * 0.85); octx.rotate(-0.25 - sd * 0.15);
  octx.fillStyle = o.hat; octx.strokeStyle = DARK; octx.lineWidth = ol * 1.4; octx.beginPath(); octx.moveTo(-r * 0.45, 0); octx.lineTo(0, -r * 1.1); octx.lineTo(r * 0.45, 0); octx.closePath(); octx.stroke(); octx.fill();
  octx.save(); octx.clip(); octx.fillStyle = '#ffffff'; for (let j = 0; j < 3; j++) { octx.beginPath(); octx.arc((j - 1) * r * 0.22, -r * (0.25 + 0.25 * j), r * 0.07, 0, 7); octx.fill(); } octx.restore();
  octx.fillStyle = '#ff4fa0'; octx.beginPath(); octx.arc(0, -r * 1.12, r * 0.13, 0, 7); octx.fill(); octx.restore(); }
const KX7 = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { if (c._side === undefined || !c.armDepth) faceInfo(c, P, k); if (c.o) { drawHair(c, P, r, ol); drawFace(c, P, r, ol); drawHat(c, P, r, ol); } KX7(c, P, r, k, ol); };
// ---------- hero timeline ----------
const KS = [[0, -1.6], [TS[0] + 0.4, SS[0]]]; for (let i = 0; i < 6; i++) KS.push([TS[i] + (i === 5 ? 1.7 : 1.8), SS[i]], [TS[i + 1] + 0.4, SS[i + 1]]);
KS.push([TS[6] + 1.3, SS[6]], [18.3, NS], [T_DOOR - 0.15, NS + 2.5]);
function heroS0(t) { if (t <= KS[0][0]) return KS[0][1]; for (let j = 0; j < KS.length - 1; j++) if (t < KS[j + 1][0]) return lerp(KS[j][1], KS[j + 1][1], prog(t, KS[j][0], KS[j + 1][0])); return KS[KS.length - 1][1]; }
function heroS(t) { let s = heroS0(t); const a = TS[5]; s -= 0.55 * ease(prog(t, a + 0.3, a + 0.95)) * (1 - ease(prog(t, a + 1.1, a + 1.5))); return s; }
const HXT = smoothTable(t => xOf(heroS(t)), 30);
const arrive = []; for (let i = 1; i <= NS; i++) { let lo = 0, hi = 24; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; if (heroS0(m) >= i - 0.4) hi = m; else lo = m; } arrive[i] = hi; }
const T_DBX = (() => { let lo = TS[6], hi = 19; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; if (heroS(m) >= SS[6] + 1.25) hi = m; else lo = m; } return hi; })();
const segOf = t => { for (let i = 0; i < 7; i++) if (t >= TS[i] && t < TS[i] + 2.3) return i; return -1; };
// ---------- poses ----------
const WALKC = ph => { const p = gaitPose(ph, false); const s = Math.sin(ph); p.L[0] = 0.25 + 0.55 * s; p.R[0] = 0.25 - 0.55 * s; p.L[1] = -0.25 - 0.9 * Math.max(0, Math.sin(ph + 1.1)); p.R[1] = -0.25 - 0.9 * Math.max(0, Math.sin(ph + Math.PI + 1.1)); p.lean = 0.12; p.aL = [-0.5 * s, 0.15, 0.6, 0]; p.aR = [0.5 * s, 0.15, 0.6, 0]; return p; };
const STANDH = { lean: 0.03, head: 0, py: 0, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.05, 0.2, 0.25, 0], aR: [0.05, 0.2, 0.25, 0] };
const REACHP = t => ({ ...STANDH, lean: 0.15, head: 0.1, L: [0.15, -0.1, 0.1], R: [-0.1, 0, 0.1], aR: [0.95, 0.25, 0.45 + 0.05 * Math.sin(t * 5), 0] });
const YAWN = t => ({ ...STANDH, lean: -0.12, head: -0.35, aL: [0.35, 2.5 + 0.08 * Math.sin(t * 3), 0.7, 0], aR: [0.35, 2.5 + 0.08 * Math.sin(t * 3 + 1), 0.7, 0] });
const LEVERP = t => ({ ...STANDH, lean: 0.1, head: 0.05, aR: [1.15, 0.6, 0.35, 0] });
const PULLED = t => ({ lean: 0.5 + 0.04 * Math.sin(t * 24), head: -0.2, py: -0.06, L: [0.75, -0.6, 0.18], R: [-0.45, -0.15, 0.18], aL: [-1.0, 0.35, 0.15, 0], aR: [-1.0, 0.35, 0.15, 0] });
const FACEOFF = t => ({ ...STANDH, lean: 0.06, head: -0.15, L: [0.15, -0.05, 0.22], R: [-0.15, 0, 0.22], aL: [0.15, 0.35, 0.9, 0], aR: [0.15, 0.35, 0.9, 0] });
const TEMPT = [REACHP, YAWN, REACHP, LEVERP, REACHP, PULLED, FACEOFF];
const bump = u => Math.sin(Math.PI * clamp(u));
const ACT = [
  u => ({ ...STANDH, lean: 0.1, head: 0, L: [0.1, -0.1, 0.12], R: [-0.1, 0, 0.12], aR: [lerp(1.4, 0.5, ease(u)), lerp(-0.4, 1.7, ease(u)), lerp(1.3, 0.05, ease(u)), 0] }),      // backhand swipe
  u => { const k = bump(u * 1.1); return { lean: -0.25 * k, head: -0.05, py: 0, L: [-0.15, -0.15 * k, 0.12], R: [lerp(0.3, 1.6, k), lerp(-1.4, -0.05, k), 0.12], aL: [0.3, 1.0, 0.5, 0], aR: [-0.5, 0.9, 0.5, 0] }; },   // front kick
  u => ({ ...STANDH, lean: lerp(-0.08, 0.2, ease(prog(u, 0.3, 0.7))), head: -0.08, L: [0.25, -0.15, 0.14], R: [-0.25, 0, 0.14], aR: [1.55, 0.12, 0.05, 0], aL: [0.2, 0.3, 0.4, 0] }),       // stop palm + push
  u => ({ ...STANDH, lean: -0.06, head: -0.1, aL: [0.85, 0.05, 2.1, 0.9], aR: [0.85, 0.05, 2.1, 0.9] }),        // crossed arms + head shake
  u => { const p = prog(u, 0, 0.45), q = ease(prog(u, 0.45, 0.85)); return { lean: lerp(lerp(0.15, 0.85, ease(p)), -0.25, q), head: -0.3, py: lerp(-0.12, -0.05, q), L: [lerp(0.6, 1.0, ease(p)), -1.1, 0.2], R: [lerp(0.2, 0.7, ease(p)), -0.9, 0.2], aL: [lerp(0.9, 1.5, ease(p)) - 0.9 * q, 0.15, 0.2, 0], aR: [lerp(0.9, 1.4, ease(p)) - 0.9 * q, 0.15, 0.2, 0] }; },   // crouch + yank plug
  u => { const q = ease(clamp(u * 2)); return { lean: lerp(0.5, 0.25, q), head: -0.25, py: -0.03, L: [0.6, -0.5, 0.2], R: [-0.3, -0.1, 0.2], aL: [lerp(-1.0, 1.9, q), lerp(0.35, 1.0, q), 0.2, 0], aR: [lerp(-1.0, 1.9, q), lerp(0.35, 1.0, q), 0.2, 0] }; },   // break free
  u => ({ ...STANDH }),
];
const VICT7 = t => ({ lean: -0.08, head: -0.3, py: 0, L: [0.05, 0, 0.2], R: [0.05, 0, 0.2], aL: [0.2, 2.6 + 0.08 * Math.sin(t * 6), 0.15, 0.15], aR: [0.2, 2.6 + 0.08 * Math.sin(t * 6 + 1), 0.15, 0.15] });
const PULLF = t => ({ lean: -0.4 + 0.04 * Math.sin(t * 24 + 1), head: 0.1, py: -0.05, L: [0.55, -0.35, 0.2], R: [-0.35, -0.1, 0.2], aL: [1.45, 0.2, 0.1, 0], aR: [1.5, 0.1, 0.1, 0] });
const LOOM = t => ({ lean: 0.15, head: 0.25, L: [0.1, -0.05, 0.3], R: [-0.1, 0, 0.3], aL: [0.9, 1.2 + 0.1 * Math.sin(t * 3), 0.6, 0], aR: [0.9, 1.2 + 0.1 * Math.sin(t * 3 + 1), 0.6, 0] });
const WALKD = nrm3([1, 0, 0.22]);
const objC = i => { const o = OBJ[i]; return [o.x, o.y + o.def.h * 0.55, o.z]; };
const headW = c => { const v = new THREE.Vector3(0, 0.17, 0); c.root.updateMatrixWorld(true); c.neck.localToWorld(v); return v; };
function placeAll(t) {
  for (const c of ALL) { c._side = undefined; c.faceYaw = 0; c.gx = undefined; c.gy = 0; }
  // ----- hero -----
  { const c = HERO, s = heroS(t), x = xOf(s), y = yOf(s); let pose = WALKC(Math.max(0, s + 1.6) * Math.PI); let fwd = WALKD; c.mood = 'calm'; c.chain = prog(t, T_VIC, T_VIC + 0.5);
    const i = segOf(t);
    if (i >= 0) { const u = t - TS[i]; const w = win(t, TS[i] + 0.35, TS[i] + (i === 6 ? 1.35 : 1.85), 0.22);
      let sp = TEMPT[i](t); if (u > 1.25 && i < 6) sp = mixPose(sp, ACT[i](prog(u, 1.25, 1.85)), ease(prog(u, 1.25, 1.4)));
      if (w > 0) pose = mixPose(pose, sp, w);
      const o = OBJ[i]; const dir = i >= 5 ? [1, 0, 0.25] : nrm3([o.x - x, 0, o.z - HZ]); const fw = i >= 5 ? 1 : w * (1 - ease(prog(u, 1.6, 1.85)));
      fwd = nrm3(lerp3(WALKD, nrm3(dir), fw));
      if (u > 0.35 && u < 1.0) { c.mood = i === 1 ? 'sleepy' : i === 5 ? 'strain' : i === 6 ? 'worry' : 'tempt'; c.gx = i >= 5 ? undefined : 0.6; c.gy = i === 6 ? -0.6 : 0.2; }
      else if (u >= 1.0 && u < 2.0) c.mood = i === 5 ? 'strain' : 'det';
      if (i === 3 && u > 1.25 && u < 1.9) c.faceYaw = 0.45 * Math.sin((u - 1.25) * 22);
      if (i === 6 && u > 1.3) { pose = WALKC(s * Math.PI); pose.lean = 0.35; pose.aL = [0.7, 0.1, 1.9, 0]; pose.aR = [0.3, 0.2, 1.4, 0]; c.mood = 'det'; }
    }
    if (t > T_DBX - 0.6 && t < 18.4) c.mood = 'det';
    if (t > T_DOOR - 0.15) { const u = prog(t, T_DOOR - 0.15, T_DOOR + 0.4); pose = mixPose(pose, STANDH, ease(u)); fwd = nrm3([1, 0, -0.9]); c.mood = 'calm'; c.gy = -0.2; }
    if (t > T_VIC - 0.3) { pose = mixPose(STANDH, VICT7(t), ease(prog(t, T_VIC - 0.3, T_VIC + 0.25))); fwd = nrm3(lerp3([1, 0, -0.9], [-0.25, 0, 1], ease(prog(t, T_VIC - 0.4, T_VIC + 0.2)))); c.mood = 'happy'; }
    runAt(c, x, HZ, breathe(pose, t), fwd, y);
    c.glowK = 0.4 + 0.5 * prog(t, T_DOOR, T_DOOR + 0.6); c.glowCol = t > T_DOOR ? 'rgba(255,205,110,0.7)' : 'rgba(80,225,235,0.55)'; }
  // ----- party friends -----
  { const a = TS[5], tF = a + 1.42; if (t > a - 0.05 && t < a + 2.3) { const hs = heroS(Math.min(t, tF));
      [[F1, 0.95, HZ + 0.22, 0], [F2, 1.75, HZ - 0.3, 1]].forEach(([c, back, z, j]) => { c.alpha = clamp((t - a) / 0.15) * (1 - prog(t, a + 1.9, a + 2.3)); c.mood = t < tF ? 'happy' : 'dizzy';
        if (t < tF) { const s = hs - back; const pose = t < a + 0.25 ? STANDH : PULLF(t + j); runAt(c, xOf(s) + (t < a + 0.25 ? -0.3 * (1 - (t - a) / 0.25) : 0), z, breathe(pose, t), [1, 0, 0.12], yOf(s)); }
        else { const d = t - tF, u = clamp(d / 0.9), e = 1 - Math.pow(1 - u, 1.6); const s = lerp(hs - back, hs - back - 2.8 - j, e); const ang = 4.0 * Math.PI * e + j; const up = [-Math.sin(ang), Math.cos(ang), 0];
          const bnc = 0.28 * Math.abs(Math.sin(e * Math.PI * 4)) * (1 - u); pelAt(c, [xOf(s), yOf(s) + 0.42 + bnc, z], TUCK, nrm3([up[1], -up[0], 0.001]), up); } }); } }
  // ----- doubt -----
  { const a = TS[6]; if (t > a && t < T_DBX + 0.25) { const c = DB; const rise = easeOut(prog(t, a, a + 0.7)); const sc = lerp(1.0, 2.1, rise); c.root.scale.setScalar(sc); c.sz = sc; c.alpha = 0.92 * rise * (1 - prog(t, T_DBX, T_DBX + 0.2));
      const s = SS[6] + 1.7; runAt(c, xOf(s), HZ - 0.12, breathe(LOOM(t), t, 2), nrm3([-1, 0, 0.25]), yOf(s) - 1.6 * (1 - rise)); c.grey = 0; } }
}
// ---------- world animation ----------
const popS = (t, a) => { const u = prog(t, a, a + 0.38); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); };
function worldAnim(t) {
  for (let i = 1; i <= NS; i++) STEPS[i].em.opacity = t > arrive[i] ? 0.25 + 0.75 * Math.exp(-(t - arrive[i]) * 2) : 0;
  for (const o of OBJ) { if (o.i >= 5) { o.g.visible = false; o.L.intensity = 0; continue; } const vis = t > o.tA && t < o.tB + 0.55; o.g.visible = vis; if (!vis) { o.L.intensity = 0; continue; }
    const br = prog(t, o.tB, o.tB + 0.45); const s = popS(t, o.tA) * (1 - Math.pow(br, 0.7)); o.inner.scale.setScalar(Math.max(0.001, s * 1.3)); o.inner.position.set(0, 0.04 * Math.sin(t * 3 + o.i), 0); o.inner.rotation.set(0, 0, 0);
    o.L.intensity = 1.8 * s * (0.85 + 0.15 * Math.sin(t * 9));
    if (o.i === 0) { o.inner.position.x = 1.6 * br * br; o.inner.position.y += 0.7 * br; o.inner.rotation.z = -5 * br; o.part.rotation.y = -0.5 + 0.15 * Math.sin(t * 2); }
    if (o.i === 1) { o.clock.position.y = 0.72 + (t > o.tA + 0.4 && t < o.tB ? 0.015 * Math.sin(t * 70) : 0); }
    if (o.i === 2) { o.part.rotation.y = t * 1.2; o.inner.position.x = 2.2 * br; o.inner.position.y += 0.9 * br - 0.2 * br * br; o.inner.rotation.z = -3 * br; }
    if (o.i === 3) { const lose = t > o.tB - 0.25; o.scr.material.map = lose ? slotLose : slot777; o.lever.rotation.x = t > o.tA + 0.6 && t < o.tA + 1.0 ? -0.9 * bump(prog(t, o.tA + 0.6, o.tA + 1.0)) : 0; o.inner.rotation.z = -0.9 * br * br; o.L.color.set(lose ? 0xff3020 : 0xffd23a); }
    if (o.i === 4) { const off = t > o.tB - 0.1; o.scr.material.map = off ? tvOff : tvPlay; o.scr.scale.y = off ? Math.max(0.02, 1 - prog(t, o.tB - 0.1, o.tB)) : 1; o.L.intensity *= off ? 0.15 : 1; } }
  // door
  const op = ease(prog(t, T_DOOR, T_DOOR + 0.7)); LEAF[0].piv.rotation.y = -1.6 * op; LEAF[1].piv.rotation.y = 1.6 * op; lightPlM.opacity = 0.25 + 0.75 * op; doorL.intensity = 3 + 30 * op; goldM.emissiveIntensity = 0.55 + 0.6 * op;
  for (const L of LANT) L.intensity = 3.5 * (0.9 + 0.1 * Math.sin(t * 7 + L.position.x)); }
// ---------- camera ----------
const camOf = (cp, look, fov) => ({ cp, look, fov });
function wideCam(t, z = 1) { const hx = tb(HXT, t), hy = yLin(hx); const sh = 1.5 * win(t, TS[5] - 0.2, TS[5] + 2.5, 0.45); return camOf([hx - 1.2 * z - sh, hy + 1.55 * z, HZ + 5.6 * z + sh * 0.6], [hx + 0.75 - sh, hy + 1.0 - sh * 0.3, 0.0], 42); }
function faceCam(i, u0, u1, u) { const H = headW(HERO); let d; if (i >= 5) d = [1, 0, 0]; else { const o = OBJ[i]; d = nrm3([o.x - H.x, 0, o.z - H.z]); } const cd = nrm3([d[0] * 0.8, 0, d[2] * 0.8 + 1.0]); const dist = lerp(2.9, 2.4, ease(prog(u, u0, u1)));
  return camOf([H.x + cd[0] * dist, H.y + 0.1, H.z + cd[2] * dist], [H.x + d[0] * 0.15, H.y - 0.32, H.z], 40); }
function otsCam(i, u) { const O = objC(i); const k = ease(prog(u, 0.5, 0.92)); return camOf([O[0] - 0.7, O[1] + 0.35, O[2] + lerp(3.4, 2.9, k)], [O[0], O[1] + 0.1, O[2]], 42); }
function otsCamOld(i, u) { const H = headW(HERO), o = OBJ[i]; const O = objC(i); const d = nrm3([O[0] - H.x, 0, O[2] - H.z]); const pp = [-d[2], 0, d[0]]; const k = ease(prog(u, 0.5, 0.92));
  return camOf([H.x - d[0] * 1.5 - pp[0] * 0.5, H.y + 0.55, H.z - d[2] * 1.5 - pp[2] * 0.5 + 0.6], [lerp(O[0], O[0], k), O[1] + 0.05, O[2]], lerp(44, 36, k)); }
function CAMF(t) {
  if (t < 1.1) { const w = wideCam(t, 1.3); return camOf([w.cp[0] + 0.6, w.cp[1] + 0.2, w.cp[2]], [w.look[0] + 0.3, w.look[1] + 0.9, w.look[2]], 46); }
  const i = segOf(t);
  if (i >= 0 && t < 18) { const u = t - TS[i]; const ots = i === 0 || i === 3 || i === 4;
    if (u >= 0.5 && u < 1.35) { if (ots && u < 0.92) return otsCam(i, u);
      if (i === 6 && u < 0.92) { const H = headW(HERO), dx = xOf(SS[6] + 1.7), dy = yOf(SS[6] + 1.7); return camOf([H.x - 0.35, H.y - 0.25, HZ + 2.1], [dx, dy + 1.9, HZ], 52); }
      return faceCam(i, 0.5, 1.35, u); } }
  if (t < T_DOOR - 0.5) return wideCam(t, t > 17.2 ? lerp(1, 1.15, prog(t, 17.2, 18.4)) : 1);
  const hx = xOf(NS + 2.5), hy = TOPY;
  if (t < T_VIC - 0.2) { const u = prog(t, T_DOOR - 0.5, T_VIC - 0.2); return camOf([hx - 1.4 - 0.3 * u, hy + 0.9, HZ + 2.6 + 0.3 * u], [hx + 0.6, hy + 1.2, DOORZ], 46); }
  if (t < 21.5) { const u = prog(t, T_VIC - 0.2, 21.5); return camOf([hx - 0.6, hy + 0.75, HZ + lerp(3.2, 2.7, u)], [hx, hy + 1.25, HZ], 44); }
  if (t < 22.5) { const H = headW(HERO); const u = prog(t, 21.5, 22.5); return camOf([H.x - 0.4, H.y + 0.05, H.z + lerp(2.7, 2.3, u)], [H.x, H.y - 0.35, H.z], 40); }
  const u = ease(prog(t, 22.5, TEND)); return camOf([lerp(hx - 1.2, hx - 5.5, u), lerp(hy + 1.6, hy + 2.6, u), lerp(HZ + 4.5, HZ + 13, u)], [lerp(hx, hx - 3, u), lerp(hy + 1.1, hy - 0.5, u), -0.2], 44); }
const isClose = t => { const i = segOf(t); if (i >= 0 && t < 18) { const u = t - TS[i]; if (u >= 0.5 && u < 1.35) return true; } return t > 21.5 && t < 22.5; };
// ---------- fx + UI ----------
function goldRays7(x, y, z, a, t, R = 3.6, rgb = '255,190,70') { if (a <= 0) return; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.translate(q.x, q.y);
  const R0 = R * k; const gr = octx.createRadialGradient(0, 0, 0, 0, 0, R0); gr.addColorStop(0, `rgba(${rgb},${0.3 * a})`); gr.addColorStop(1, `rgba(${rgb},0)`); octx.fillStyle = gr; octx.fillRect(-R0, -R0, R0 * 2, R0 * 2);
  octx.rotate(t * 0.12); for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; octx.fillStyle = `rgba(${rgb},${0.06 * a})`; octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(Math.cos(an - 0.06) * R0 * 1.4, Math.sin(an - 0.06) * R0 * 1.4); octx.lineTo(Math.cos(an + 0.06) * R0 * 1.4, Math.sin(an + 0.06) * R0 * 1.4); octx.closePath(); octx.fill(); } octx.restore(); }
function label3(x, y, z, word, col, a, sub, size = 50) { if (a <= 0 || CLEAN) return; const q = scrW(x, y, z); if (q.z > 1) return; const s = 0.6 + 0.4 * a; octx.save(); octx.globalAlpha = a; octx.translate(q.x, q.y); octx.scale(s, s); octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.font = `900 ${size}px ${FONT}`; octx.letterSpacing = '5px'; octx.shadowColor = col; octx.shadowBlur = 24; octx.fillStyle = col; octx.fillText(word, 0, 0); if (sub) { octx.shadowBlur = 10; octx.shadowColor = 'rgba(0,0,0,.9)'; octx.font = `800 30px ${FONT}`; octx.letterSpacing = '4px'; octx.fillStyle = '#fff'; octx.fillText(sub, 0, size * 0.95); } octx.restore(); }
function heartFx(o, t) { const n = 7; octx.save(); for (let j = 0; j < n; j++) { const p = ((t - o.tA) * 0.6 + j / n) % 1; const q = scrW(o.x + Math.sin(j * 2.3 + t) * 0.45, o.y + 0.6 + p * 1.1, o.z + Math.cos(j * 1.7) * 0.3); if (q.z > 1) continue; const k = kAt(q); const r = 0.07 * k * (1 - p * 0.4);
    octx.globalAlpha = Math.sin(p * Math.PI) * (t < o.tB ? 1 : 0); octx.fillStyle = '#ff3d6a'; octx.shadowColor = '#ff3d6a'; octx.shadowBlur = 12; octx.beginPath(); octx.moveTo(q.x, q.y + r); octx.bezierCurveTo(q.x - r * 1.6, q.y - r * 0.2, q.x - r * 0.7, q.y - r * 1.4, q.x, q.y - r * 0.5); octx.bezierCurveTo(q.x + r * 0.7, q.y - r * 1.4, q.x + r * 1.6, q.y - r * 0.2, q.x, q.y + r); octx.fill(); } octx.restore(); }
function zzzFx(o, t) { if (t > o.tB) return; octx.save(); for (let j = 0; j < 3; j++) { const p = ((t - o.tA) * 0.5 + j / 3) % 1; const q = scrW(o.x + p * 0.35, o.y + 0.9 + p * 0.8, o.z - 0.3); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = Math.sin(p * Math.PI); octx.font = `900 ${Math.round((0.12 + 0.1 * p) * k)}px ${FONT}`; octx.fillStyle = '#9cc8ff'; octx.shadowColor = '#5aa8ff'; octx.shadowBlur = 14; octx.textAlign = 'center'; octx.fillText('Z', q.x, q.y); } octx.restore(); }
function confetti(t0, x, y, z, t) { const tt = t - t0; if (tt < 0 || tt > 2.2) return; octx.save(); const cols = ['#ff4fd8', '#ffd23a', '#4fe3ea', '#ff4f6a', '#8a6bff']; for (let j = 0; j < 60; j++) { const a = rnd(j) * 6.28, v = 1 + rnd(j + 1) * 2.4, vy = 2.5 + rnd(j + 2) * 3; const yy = y + vy * tt - 4.5 * tt * tt;
    const q = scrW(x + Math.cos(a) * v * tt * 0.7, Math.max(yy, y - 1.5), z + Math.sin(a) * v * tt * 0.5); if (q.z > 1) continue; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.rotate(tt * 9 + j); octx.globalAlpha = 1 - tt / 2.2; octx.fillStyle = cols[j % 5]; octx.fillRect(-0.03 * k, -0.012 * k, 0.06 * k, 0.024 * k); octx.restore(); } octx.restore(); }
function smoke(x, y, z, t, a, col = '150,80,255', n = 10, R = 1) { if (a <= 0) return; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let j = 0; j < n; j++) { const p = (t * 0.5 + rnd(j)) % 1; const q = scrW(x + (rnd(j + 1) - 0.5) * 1.2 * R + Math.sin(t + j) * 0.1, y + p * 2.2 * R, z + (rnd(j + 2) - 0.5) * 0.6); if (q.z > 1) continue; const k = kAt(q); const r = (0.35 + 0.4 * p) * k * R;
    const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); gr.addColorStop(0, `rgba(${col},${0.22 * a * (1 - p)})`); gr.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = gr; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); } octx.restore(); }
function cable(t) { const o = OBJ[4]; if (!o.g.visible) return; const br = prog(t, o.tB, o.tB + 0.45); const s = popS(t, o.tA) * (1 - Math.pow(br, 0.7)); if (s < 0.2) return;
  const A = scrW(o.x + 0.1, o.y + 0.15, o.z - 0.25); let Bw; const u = t - TS[4]; if (u > 1.35 && u < 1.62) Bw = handW(HERO, 'R'); else if (u >= 1.62) { const h = handW(HERO, 'R'); Bw = new THREE.Vector3(h.x - 0.1, Math.max(yOf(heroS(t)) + 0.03, h.y - 3 * (u - 1.62)), h.z); } else Bw = new THREE.Vector3(xOf(SS[4]) + 0.15, SS[4] * STH + 0.03, HZ + 0.55);
  const B = scrW(Bw.x, Bw.y, Bw.z); const k = kAt(A); octx.save(); octx.globalAlpha = s; octx.strokeStyle = '#0a0a0c'; octx.lineWidth = Math.max(2, 0.03 * k); octx.beginPath(); octx.moveTo(A.x, A.y); octx.quadraticCurveTo((A.x + B.x) / 2, Math.max(A.y, B.y) + 0.15 * k, B.x, B.y); octx.stroke();
  octx.fillStyle = '#e8e8ee'; octx.strokeStyle = DARK; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(B.x - 0.04 * k, B.y - 0.03 * k, 0.08 * k, 0.06 * k, 0.01 * k); octx.fill(); octx.stroke(); octx.restore(); }
const handW = (c, s) => c.arms[s].hand.getWorldPosition(new THREE.Vector3());
function events(t) {
  for (const o of OBJ) { if (o.i < 5 && t > o.tA && t < o.tA + 1) fx.push(['burst', o.x, o.y + 0.6, o.z, o.tA, 26, o.def.col, 0.5]);
    if (o.i < 5 && t > o.tB && t < o.tB + 1.2) { const cols = [['#ffffff', '#ff9ad0', '#d0e8ff', '#ff4fa0'], ['#7a5636', '#eef0f4', '#3a7ad8', '#5a3a24'], ['#d8923a', '#4a2814', '#4fbf3a', '#e03a2a'], ['#ffd23a', '#b0101e', '#ffe08a', '#ff3020'], ['#b06bff', '#2a0a6a', '#ffffff', '#5a3a24']][o.i];
      fx.push(['debris', o.x + (o.i === 0 ? 1.0 : o.i === 2 ? 1.2 : 0), o.y + 0.6, o.z, o.tB + (o.i === 0 || o.i === 2 ? 0.25 : 0), 26, 0.7, cols], ['burst', o.x + (o.i === 0 ? 1.0 : o.i === 2 ? 1.2 : 0), o.y + 0.7, o.z, o.tB + (o.i === 0 || o.i === 2 ? 0.25 : 0), 40, o.def.col, 0.7]); } }
  const a5 = TS[5]; if (t > a5 + 1.42 && t < a5 + 2.4) fx.push(['dust', xOf(SS[5] - 2), (SS[5] - 2) * STH, HZ, a5 + 1.8, 0.6, '120,110,130']);
  if (t > T_DBX && t < T_DBX + 1) fx.push(['burst', xOf(SS[6] + 1.7), yOf(SS[6] + 1.7) + 1.6, HZ, T_DBX, 70, '#b26bff', 1.1]);
  for (let i = 1; i <= NS; i++) { const a = arrive[i]; if (t > a && t < a + 0.6) fx.push(['burst', xOf(i), i * STH + 0.02, HZ, a, 8, '#4fe3ea', 0.25]); }
  if (t > T_DOOR && t < T_DOOR + 1.2) fx.push(['burst', DOORX - 0.6, TOPY + 1.2, DOORZ + 0.4, T_DOOR + 0.1, 80, '#ffd890', 1.3]);
  if (t > T_VIC && t < T_VIC + 1.2) fx.push(['burst', xOf(NS + 2.5), TOPY + 1.4, HZ, T_VIC, 60, '#ffe2a0', 1.0]); }
function drawObjFx(t) { if (t > OBJ[0].tA && t < OBJ[0].tB + 0.2) heartFx(OBJ[0], t); if (t > OBJ[1].tA) zzzFx(OBJ[1], t);
  { const o = OBJ[2]; if (t > o.tA && t < o.tB) smoke(o.x, o.y + 0.8, o.z, t, 0.8, '255,230,200', 5, 0.25); }
  { const o = OBJ[3]; if (t > o.tB - 0.25 && t < o.tB + 0.5) fx.push(['burst', o.x + 0.2, o.y + 0.8, o.z, o.tB - 0.25, 30, '#ffe070', 0.35]); }
  cable(t); const a5 = TS[5]; confetti(a5 + 0.05, xOf(SS[5] - 1.3), SS[5] * STH + 1.2, HZ, t);
  { const a = TS[6]; const sa = win(t, a, T_DBX + 0.8, 0.3); smoke(xOf(SS[6] + 1.7), yOf(SS[6] + 1.7) - 0.3, HZ - 0.2, t, sa * (t > T_DBX ? 1.6 : 1), '150,80,255', 12, 1.2); }
  const dg = 0.35 + 0.65 * prog(t, T_DOOR, T_DOOR + 0.7); goldRays7(DOORX - 0.3, TOPY + 1.2, DOORZ + 0.2, dg, t, lerp(1.6, 3.8, prog(t, T_DOOR, T_DOOR + 0.8))); }
function UI(t) { if (CLEAN) return; const close = isClose(t);
  // hero concept word + day counter
  if (!close && t < 22.5) { const H = headW(HERO); const s = heroS(t); const day = Math.max(1, Math.round(1 + 364 * Math.pow(clamp(s / (NS + 2)), 1.25))); const d2 = t > T_VIC ? 365 : day;
    const pop = pulse(t, T_VIC, 0.25); conceptTag7(H.x, H.y + 0.62, H.z, 'DISCIPLINE', t > T_DOOR ? '#ffd36a' : '#4fe3ea', t > T_DOOR ? '#ffe9b0' : '#bff6f8', `DAY ${d2}`, pop); }
  for (const o of OBJ) { const i = o.i; const a = win(t, o.tA + 0.1, (i === 6 ? T_DBX : o.tB) + 0.15, 0.18); if (a <= 0) continue; if (close && !(isOts(t, i))) continue;
    if (i < 5) label3(o.x, o.y + o.def.h + 0.3, o.z, o.def.label, o.def.col, a);
    else if (i === 5) label3(xOf(SS[5] - 1.3), SS[5] * STH + 1.95, HZ, 'PARTY', o.def.col, a, 'JUST ONE NIGHT...');
    else label3(xOf(SS[6] + 1.7), yOf(SS[6] + 1.7) + 3.55, HZ, 'DOUBT', o.def.col, a * prog(t, o.tA + 0.3, o.tA + 0.6), "YOU CAN'T.", 58); } }
const isOts = (t, i) => { const u = t - TS[i]; return (i === 0 || i === 3 || i === 4) && u >= 0.5 && u < 0.92 || i === 6 && u >= 0.5 && u < 0.92; };
function conceptTag7(x, y, z, word, col, subCol, sub, pop = 0) { const q = scrW(x, y, z); if (q.z > 1) return; const s = 1 + 0.15 * pop; octx.save(); octx.translate(q.x, q.y); octx.scale(s, s); octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.font = `900 50px ${FONT}`; octx.letterSpacing = '6px'; octx.shadowColor = col; octx.shadowBlur = 22; octx.fillStyle = col; octx.fillText(word, 0, 0); octx.shadowBlur = 10; octx.shadowColor = 'rgba(0,0,0,.9)'; octx.font = `800 30px ${FONT}`; octx.letterSpacing = '4px'; octx.fillStyle = subCol; octx.fillText(`—  ${sub}  —`, 0, 46); octx.restore(); }
// ---------- lights ----------
function setEnv(t) { const hx = tb(HXT, t), hy = yLin(hx); keyL.position.set(hx - 4, hy + 9, 7); keyL.target.position.set(hx, hy, 0); keyL.shadow.camera.updateProjectionMatrix();
  const H = headW(HERO); heroL.position.set(H.x + 0.3, H.y + 0.4, H.z + 0.9); heroL.intensity = t > T_DOOR ? 1.0 : 2.2;
  const dp = prog(t, T_DOOR, T_DOOR + 0.8); hemi.intensity = 0.8 + 0.2 * dp; keyL.intensity = 1.7 - 0.6 * dp; }
SHAKE = t => 0.02 * pulse(t, T_DBX, 0.25) + 0.012 * pulse(t, OBJ[1].tB, 0.2) + 0.015 * pulse(t, T_DOOR, 0.3);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); worldAnim(t); placeAll(t); setEnv(t); events(t);
  render3D(CAMF(t), 0.004 + SHAKE(t), BLOOMK);
  drawObjFx(t); drawFx(t); drawChars(t); drawFx2(t);
  fx = []; fx.push(['motes', '#ffd8b0', '#bff6f8', 30, 18]); drawFx(t);
  vignette(0.55); UI(t);
  frameEnd(t, 0.35 * pulse(t, T_DOOR + 0.1, 0.35)); overlay('#000', prog(t, TEND - 0.8, TEND));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
