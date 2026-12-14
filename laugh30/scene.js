// ================= NOBODY'S LAUGHING NOW — 100 pull-ups a day, 30 s =================
const D1 = 5, D2 = 23;
const BAR_Y = 1.98;
const HERO = [0, 0, 0];

// ---------- poses ----------
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
const TOPP = { lean: 0, head: 0.05, L: [0.5, -1.0, 0.06], R: [0.38, -1.15, 0.06], aL: [0, 1.15, 0, 2.05], aR: [0, 1.15, 0, 2.05] };
const POINT = { lean: -0.1, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.45, 0.3, 1.55, 0], aR: [1.45, 0.12, 0.05, 0] };
const BELLY = { lean: 0.28, head: 0.25, L: [0.12, -0.2, 0.08], R: [0.12, -0.2, 0.08], aL: [0.5, 0.3, 1.55, 0], aR: [0.5, 0.3, 1.55, 0] };
const LAUGHB = { lean: -0.2, head: -0.35, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.5, 1.4, 0], aR: [0.3, 0.5, 1.4, 0] };
const CROSS = { lean: -0.03, head: 0, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.95, 0.42, 1.95, 0], aR: [0.95, 0.42, 1.95, 0] };
const STARE = { lean: 0, head: 0.04, L: [0, 0, 0.07], R: [0, 0, 0.07], aL: [0.04, 0.12, 0.12, 0], aR: [0.04, 0.12, 0.12, 0] };

// ---------- shots ----------
// modes per laugher: point / laugh / belly / cross / stare / walk / null(absent)
const SHOTS = [
  { t0: 0, t1: D1, day: 1, r0: 0, r1: 3, per: 1.45, modes: ['point', 'laugh', 'belly', 'point', 'laugh'], bub: ['LOL', 'HAHA', '3 REPS?', 'WEAK', 'GIVE UP'], cam: { cp: [0, 1.45, 6.6], look: [0, 1.8, 0], fov: 34, push: 0.6 } },
  { t0: D1, t1: 7.3, day: 3, r0: 2, r1: 8, per: 0.8, modes: ['laugh', 'point', 'laugh', 'belly', 'point'], bub: ['AGAIN?', null, 'LOL', null, null], cam: { cp: [0.75, 0.45, 5.0], look: [0, 1.8, 0], fov: 40, push: 0.4 } },
  { t0: 7.3, t1: 9.6, day: 7, r0: 6, r1: 20, per: 0.75, modes: ['laugh', 'stare', null, 'point', 'cross'], bub: [null, null, null, 'STILL?', null], cam: { cp: [-1.5, 1.4, 5.6], look: [0, 1.67, 0], fov: 36, push: 0.4 } },
  { t0: 9.6, t1: 11.9, day: 12, r0: 15, r1: 40, per: 0.7, modes: [null, 'cross', null, 'stare', 'cross'], bub: [null, null, null, null, null], cam: { cp: [0.25, 1.55, 3.6], look: [0, 1.92, 0], fov: 38, push: 0.3 } },
  { t0: 11.9, t1: 14.2, day: 18, r0: 30, r1: 60, per: 0.66, modes: ['stare', null, null, null, 'cross'], bub: [null, null, null, null, null], cam: { cp: [1.5, 1.3, 5.6], look: [-0.1, 1.63, 0], fov: 36, push: 0.4 } },
  { t0: 14.2, t1: 16.5, day: 23, r0: 50, r1: 80, per: 0.64, modes: ['walk', null, null, null, null], bub: [null, null, null, null, null], cam: { cp: [0, 2.5, 6.8], look: [0, 1.5, 0], fov: 36, push: 0.5 } },
  { t0: 16.5, t1: 19, day: 27, r0: 70, r1: 92, per: 0.62, modes: [null, null, null, null, null], bub: [], cam: { cp: [-0.6, 0.8, 3.9], look: [0, 1.73, 0], fov: 42, push: 0.35 } },
];
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1);
function dayAt(t) { if (t < 19) return shotAt(t).day; if (t < D2) return 29; return 30; }

// ---------- room ----------
const floorTex = woodTex; floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 3);
const wallT = noiseTex('#1d1c22', 9000, 0.08); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(3, 1.5);
const hemi = new THREE.HemisphereLight(0xc8cce0, 0x24201c, 0.5); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1dc, 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); key.shadow.bias = -0.0005;
key.position.set(1.5, 5, 3.5); scene.add(key, key.target);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), std(0xffffff, 0.85, 0, { map: floorTex })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), std(0xffffff, 0.95, 0, { map: wallT })); wall.position.set(0, 3, -1.6); wall.receiveShadow = true; scene.add(wall);
const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), std(0xffffff, 0.95, 0, { map: wallT })); sideWall.rotation.y = Math.PI / 2; sideWall.position.set(-2.6, 3, 2); scene.add(sideWall);
const sideWall2 = sideWall.clone(); sideWall2.rotation.y = -Math.PI / 2; sideWall2.position.x = 2.6; scene.add(sideWall2);
box(14, 0.12, 0.04, std(0x111114, 0.7), 0, 0.06, -1.57);   // skirting
// pull-up bar
const metal = std(0x9a9ca3, 0.3, 0.85), dark = std(0x222228, 0.6, 0.4);
for (const x of [-0.72, 0.72]) { box(0.07, 2.25, 0.07, dark, x, 1.125, -0.12); box(0.5, 0.04, 0.5, dark, x, 0.02, -0.12); }
const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.55, 16), metal); bar.rotation.z = Math.PI / 2; bar.position.set(0, BAR_Y, 0); bar.castShadow = true; scene.add(bar);
box(0.05, 0.3, 0.05, dark, -0.72, BAR_Y + 0.1, -0.06); box(0.05, 0.3, 0.05, dark, 0.72, BAR_Y + 0.1, -0.06);
box(0.04, 0.04, 0.16, dark, -0.72, BAR_Y, -0.05); box(0.04, 0.04, 0.16, dark, 0.72, BAR_Y, -0.05);
// mats, plates, bench
box(1.8, 0.02, 1.2, std(0x2a1416, 0.9), 0, 0.01, 0.1).castShadow = false;
box(1.1, 0.42, 0.34, std(0x1f1f24, 0.7), 1.75, 0.21, -1.05);
for (let i = 0; i < 3; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22 - i * 0.03, 0.22 - i * 0.03, 0.05, 20), dark); pl.position.set(-1.75, 0.025 + i * 0.055, -1.05); pl.castShadow = true; scene.add(pl); }
// window (city at night) + rain layer
const cityTex = canvasTex(512, 640, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1020'); gr.addColorStop(1, '#22182a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { const bw = 40 + Math.random() * 70, bh = 180 + Math.random() * 380, bx = i * 38 - 20; g.fillStyle = '#07080d'; g.fillRect(bx, h - bh, bw, bh);
    for (let y = h - bh + 12; y < h - 8; y += 22) for (let x = bx + 6; x < bx + bw - 8; x += 14) if (Math.random() < 0.28) { g.fillStyle = Math.random() < 0.7 ? '#ffcf7a' : '#ff6a5a'; g.fillRect(x, y, 6, 9); } }
});
const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.85), new THREE.MeshBasicMaterial({ map: cityTex })); winGlass.position.set(1.45, 2.15, -1.585); scene.add(winGlass);
const rainTex = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, l = 14 + Math.random() * 30; g.strokeStyle = `rgba(190,210,255,${0.25 + Math.random() * 0.4})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + l); g.stroke(); } });
rainTex.wrapS = rainTex.wrapT = THREE.RepeatWrapping;
const rain = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.85), new THREE.MeshBasicMaterial({ map: rainTex, transparent: true, opacity: 0 })); rain.position.set(1.45, 2.15, -1.58); scene.add(rain);
const frameM = std(0x0c0c0f, 0.6);
box(1.62, 0.07, 0.06, frameM, 1.45, 3.1, -1.56); box(1.62, 0.07, 0.06, frameM, 1.45, 1.2, -1.56); box(0.07, 1.95, 0.06, frameM, 0.67, 2.15, -1.56); box(0.07, 1.95, 0.06, frameM, 2.23, 2.15, -1.56);
box(0.04, 1.9, 0.05, frameM, 1.45, 2.15, -1.56); box(1.55, 0.04, 0.05, frameM, 1.45, 2.3, -1.56);
// door (light behind it) for the ending
const doorM = new THREE.MeshBasicMaterial({ color: 0x3a3226 }); const door = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.05), doorM); door.position.set(-1.55, 1.03, -1.585); scene.add(door);
box(1.05, 0.06, 0.06, frameM, -1.55, 2.08, -1.56); box(0.06, 2.08, 0.06, frameM, -2.05, 1.04, -1.56); box(0.06, 2.08, 0.06, frameM, -1.05, 1.04, -1.56);
// tracker poster
const posterCv = document.createElement('canvas'); posterCv.width = 512; posterCv.height = 680; const posterTex = new THREE.CanvasTexture(posterCv); posterTex.colorSpace = THREE.SRGBColorSpace;
let posterDay = -1;
function drawPoster(day) {
  if (day === posterDay) return; posterDay = day; const g = posterCv.getContext('2d');
  g.fillStyle = '#ece4d2'; g.fillRect(0, 0, 512, 680); g.fillStyle = '#16161a'; g.font = '900 58px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('100 PULL-UPS', 256, 82);
  g.fillStyle = '#d11f30'; g.font = '800 26px Inter, sans-serif'; g.fillText('A DAY  ·  30 DAYS', 256, 124);
  for (let i = 0; i < 30; i++) { const c = i % 6, r = Math.floor(i / 6), x = 36 + c * 74, y = 160 + r * 92; g.strokeStyle = '#8a8478'; g.lineWidth = 2; g.strokeRect(x, y, 66, 82);
    g.fillStyle = '#8a8478'; g.font = '700 18px Inter, sans-serif'; g.textAlign = 'left'; g.fillText(String(i + 1), x + 6, y + 22);
    if (i < day - 1 || (day === 30 && i === 29)) { g.strokeStyle = '#d11f30'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 14, y + 22); g.lineTo(x + 54, y + 70); g.moveTo(x + 54, y + 22); g.lineTo(x + 14, y + 70); g.stroke(); } }
  g.fillStyle = '#16161a'; g.font = '800 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('= 3,000', 256, 652);
  posterTex.needsUpdate = true;
}
const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), std(0xffffff, 0.9, 0, { map: posterTex })); poster.position.set(-0.6, 2.3, -1.58); poster.receiveShadow = true; scene.add(poster);
// lamp + lights
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 20, 1, true), std(0x15151a, 0.5, 0.5, { side: THREE.DoubleSide })); shade.position.set(0, 3.05, 0.25); scene.add(shade);
box(0.01, 0.6, 0.01, dark, 0, 3.45, 0.25);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); bulb.position.set(0, 2.96, 0.25); scene.add(bulb);
const lamp = new THREE.PointLight(0xffd29a, 9, 7, 1.5); lamp.position.set(0, 2.85, 0.3); scene.add(lamp);
const rim = new THREE.PointLight(0xff2a3d, 6, 5, 1.6); rim.position.set(0, 1.7, -0.9); scene.add(rim);
const winL = new THREE.PointLight(0x6f8cff, 0, 5, 1.6); winL.position.set(1.4, 2.0, -1.2); scene.add(winL);
const doorL = new THREE.PointLight(0xffc98a, 0, 4, 1.6); doorL.position.set(-1.55, 1.3, -1.2); scene.add(doorL);

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.6)'; hero.glowK = 0.45;
const LPOS = [[-1.05, 0.25], [-0.62, 0.95], [-1.3, -0.65], [0.62, 0.95], [1.05, 0.25]];
const LFIN = [[-1.25, -0.9], [-0.85, -1.05], [-0.5, -1.15], [0.8, -1.05], [1.2, -0.9]];
const laughers = LPOS.map(() => { const c = makeChar(false); c.grey = 1; return c; });
const handsMid = (ch, out) => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return out.addVectors(a, b).multiplyScalar(0.5); };
const _hm = new THREE.Vector3();
function hangAt(c, shake = 0, t = 0) {
  const p = mixPose(HANG, TOPP, ease(c));
  if (shake) { p.head += Math.sin(t * 43) * 0.05 * shake; p.L[0] += Math.sin(t * 31) * 0.08 * shake; p.R[0] += Math.sin(t * 37) * 0.08 * shake; p.lean += Math.sin(t * 29) * 0.03 * shake; }
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, 0, 0);
  handsMid(hero, _hm); hero.root.position.set(HERO[0] - _hm.x, BAR_Y - 0.01 - _hm.y, HERO[2] - _hm.z);
}
// pull-up cycle: returns c (0 hang .. 1 top) for phase u in [0,1)
const cyc = u => u < 0.45 ? ease(u / 0.45) : (u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45));
function heroAt(t) {
  hero.root.visible = true; const day = dayAt(t); setBulk(hero, 0.85 * Math.pow((day - 1) / 29, 0.8));
  if (t < 19) { const S = shotAt(t); const u = ((t - S.t0) / S.per + (S === SHOTS[0] ? 0.62 : 0)) % 1;
    let c = cyc(u); if (S === SHOTS[0]) c *= 0.92; hangAt(c, S === SHOTS[0] ? 0.7 : 0.15, t); return; }
  if (t < D2) { // low point: slow, shaking, stuck halfway on the last one
    if (t < 21.9) { const u = ((t - 19) / 1.45) % 1; hangAt(cyc(u) * 0.97, 0.8 + 0.6 * prog(t, 19, 21.9), t); return; }
    hangAt(lerp(0, 0.55, ease(prog(t, 21.9, 22.4))) - 0.04 * Math.sin(t * 9), 1.8, t); return; }
  if (t < 24.45) { // final drop: explode up, one more, hold at the top
    let c; if (t < 23.3) c = lerp(0.55, 1, easeOut(prog(t, D2, 23.3))); else if (t < 23.55) c = lerp(1, 0.05, ease(prog(t, 23.3, 23.55))); else if (t < 23.85) c = lerp(0.05, 1, easeOut(prog(t, 23.55, 23.85))); else c = 1;
    hangAt(c, 0, t); return; }
  // drop to the floor and stand / flex
  const f = prog(t, 24.45, 24.75); const p = f < 1 ? mixPose(HANG, { ...STAND, L: [0.6, -1.2, 0.1], R: [0.6, -1.2, 0.1], py: -0.18 }, f) : breathe(mixPose({ ...STAND, py: -0.15, L: [0.5, -1.0, 0.1], R: [0.5, -1.0, 0.1] }, FLEX, ease(prog(t, 24.8, 25.3))), t);
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, f < 1 ? lerp(0.82, 0, f * f) : 0, 0.15);
}
const bubbles = [];
function laugherAt(i, t) {
  const ch = laughers[i]; ch.tag = null; bubbles[i] = null;
  if (t >= 24.6 && t < 27) { // ending: all of them stand at the back, silent
    ch.root.visible = t >= 24.6; const [x, z] = LFIN[i]; applyPose(ch, breathe(STARE, t + i, 0.4)); standAt(ch, [x, 0, z], [-x * 0.6, 0, 1.4]);
    if (t > 25.3 + i * 0.12) bubbles[i] = { s: '...', t0: 25.3 + i * 0.12 }; return; }
  const S = t < 19 ? shotAt(t) : null; const mode = S ? S.modes[i] : null;
  if (!mode) { ch.root.visible = false; return; }
  ch.root.visible = true; let [x, z] = LPOS[i]; const lt = t * 1 + i * 0.37;
  const bob = Math.abs(Math.sin(lt * 9)) ; let p;
  if (mode === 'point') p = { ...POINT, lean: POINT.lean - 0.05 * bob, head: POINT.head - 0.08 * bob, py: -0.02 * bob };
  else if (mode === 'laugh') p = { ...LAUGHB, lean: LAUGHB.lean - 0.07 * bob, py: -0.02 * bob };
  else if (mode === 'belly') p = { ...BELLY, lean: BELLY.lean + 0.08 * bob, py: -0.03 * bob };
  else if (mode === 'cross') p = breathe(CROSS, lt, 0.5);
  else if (mode === 'stare') p = breathe(STARE, lt, 0.5);
  else if (mode === 'walk') { const w = prog(t, S.t0 + 0.4, S.t1 - 0.1); x = lerp(x, -1.55, w); z = lerp(z, -1.2, w); p = gaitPose(t * 1.6, false); ch.root.visible = w < 0.97; standAt(ch, [x, 0, z], [-1.55 - LPOS[i][0], 0, -1.2 - LPOS[i][1]]); applyPose(ch, p); return; }
  applyPose(ch, p);
  const dx = HERO[0] - x, dz = HERO[2] - z; standAt(ch, [x, 0, z], [dx, 0, dz + 1.3]);
  const b = S.bub[i]; if (b) { const tb = S.t0 + (S === SHOTS[0] ? 0.5 + i * 0.55 : 0.3 + i * 0.12); if (t > tb) bubbles[i] = { s: b, t0: tb }; }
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
function repsAt(t) {
  if (t < 19) { const S = shotAt(t); if (S === SHOTS[0]) return Math.min(3, Math.floor((t + 0.62 * S.per - 0.55 * S.per) / S.per + 0.001)); return Math.round(lerp(S.r0, S.r1, Math.pow(prog(t, S.t0 + 0.1, S.t1 - 0.3), 0.8))); }
  if (t < D2) return t < 19.9 ? 96 : t < 21.3 ? 97 : 98;
  return t < 23.2 ? 98 : t < 23.85 ? 99 : 100;
}
function counter(t, alpha) {
  if (alpha <= 0) return; const r = repsAt(t), x = 70, y = 1345; const done = r >= 100; const bump = 1 + 0.18 * pulse(t, Math.floor(t * 8) / 8, 0.06) * (t > D1 && t < 19 ? 1 : 0) + 0.3 * pulse(t, 23.85, 0.25);
  octx.save(); octx.globalAlpha = alpha; octx.fillStyle = 'rgba(6,6,8,.82)'; octx.strokeStyle = done ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.25)'; octx.lineWidth = 3;
  if (done) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(x, y - 95, 330, 170, 22); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('PULL-UPS', x + 30, y - 56, 26, 800, 'rgba(255,255,255,.7)', 6, 1, 'left');
  octx.save(); octx.translate(x + 30, y + 18); octx.scale(bump, bump); text(String(r), 0, 0, 104, 900, done ? '#ff2a3d' : '#fff', 0, 1, 'left', done ? 'rgba(255,42,61,.9)' : null);
  octx.font = `900 104px ${FONT}`; const nw = octx.measureText(String(r)).width; octx.restore();
  text('/100', x + 34 + nw * bump, y + 34, 40, 800, 'rgba(255,255,255,.55)', 1, 1, 'left');
  // progress bar
  octx.fillStyle = 'rgba(255,255,255,.12)'; octx.fillRect(x + 30, y + 62, 270, 6); octx.fillStyle = '#ff2a3d'; octx.fillRect(x + 30, y + 62, 270 * r / 100, 6);
  octx.restore();
}
function bigCaption(lines, t0, t1, t, y = 410) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}
function rainOverlay(t, k) { if (k <= 0) return; octx.save(); octx.globalAlpha = 0.18 * k; octx.strokeStyle = '#9fb4ff'; octx.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const x = (rnd(i) * W * 1.2 + t * 60) % (W * 1.1), y = (rnd(i + 50) * H + t * 1800 * (0.7 + rnd(i + 9) * 0.6)) % (H + 200) - 100; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 8, y + 70); octx.stroke(); }
  octx.restore(); }
function sparks(t, k) { if (k <= 0) return; const p = scr(hero.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 460, y = p.y + 80 - ph * 420;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.8; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore(); }
function sweat(t, k) { if (k <= 0) return; const hd = scr(hero.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i / 6) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff'; octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 80, hd.y - 10 + ph * 110, 5, 9, 0, 0, 7); octx.fill(); }
  octx.restore(); }

// ---------- camera ----------
function camAt(t) {
  if (t < 19) { const S = shotAt(t), c = S.cam, u = prog(t, S.t0, S.t1); const cp = [...c.cp]; const dir = [c.look[0] - cp[0], c.look[1] - cp[1], c.look[2] - cp[2]], L = Math.hypot(...dir);
    for (let k = 0; k < 3; k++) cp[k] += dir[k] / L * c.push * u; return { cp, look: c.look, fov: c.fov }; }
  if (t < D2) { const u = ease(prog(t, 19, D2)); return { cp: [lerp(-0.4, 0.15, u), lerp(1.5, 1.7, u), lerp(5.4, 3.8, u)], look: [0, lerp(1.7, 1.8, u), 0], fov: 38 }; }
  if (t < 24.45) { const u = prog(t, D2, 24.45); return { cp: [lerp(0.6, 0.45, u), lerp(0.6, 0.75, u), lerp(3.6, 3.3, u)], look: [0, 1.9, 0], fov: 44 }; }
  const u = ease(prog(t, 24.45, 26.2)); return { cp: [lerp(0.4, 0, u), lerp(1.0, 1.4, u), lerp(3.4, 6.6, u)], look: [0, lerp(1.0, 1.25, u), -0.2], fov: 38 };
}

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const low = prog(t, 19, 19.6) * (t < D2 ? 1 : 0), fin = t >= D2 ? 1 : 0;
  if (t < 27) {
    heroAt(t); laughers.forEach((_, i) => laugherAt(i, t)); drawPoster(dayAt(t));
    // lighting moods
    lamp.intensity = lerp(9, 2.2, low) + 5 * fin; lamp.color.setHex(low > 0.5 ? 0xb9c4ff : 0xffd29a);
    key.intensity = lerp(1.5, 0.35, low) + 0.3 * fin; hemi.intensity = lerp(0.5, 0.18, low);
    rim.intensity = 6 + 4 * low + 12 * fin * (0.6 + 0.4 * pulse(t, 23.85, 0.6)); winL.intensity = 7 * low;
    rain.material.opacity = low; rainTex.offset.y = t * 1.6;
    doorL.intensity = t > 24.5 ? 6 : 0; doorM.color.setHex(t > 24.5 ? 0xffd9a0 : 0x3a3226);
    scene.fog.color.setHex(low > 0.5 ? 0x060912 : 0x0a0607); scene.fog.density = 0.03 + 0.03 * low;
    const cam = camAt(t); const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.4) + 0.04 * pulse(t, 23.85, 0.3) + 0.008 * low; const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
    bloom.strength = 0.5 + 0.35 * fin;
    composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    rainOverlay(t, low * 0.6);
    sparks(t, fin * 1.3 + (t > D1 && t < 19 ? 0.35 : 0));
    hero.glowK = 0.45 + 0.4 * fin;
    drawSticks([hero, ...laughers], null, t);
    sweat(t, low + (t < D1 ? 0.6 : 0));
    // vignette
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.55 + 0.25 * low})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (low > 0) overlay('#0a1530', 0.22 * low);
    if (!CLEAN) {
      bubbles.forEach((b, i) => { if (b && laughers[i].root.visible) bubble(laughers[i], b, t); });
      // header
      const hy = TT ? 230 : 190; const pa = prog(t, 0.05, 0.35); const day = dayAt(t);
      pill(`DAY ${day}`, hy, day === 30, pa, (t > D1 && t < 19 ? 1 + 0.08 * pulse(t, shotAt(t).t0, 0.2) : 1) * (1 + 0.18 * pulse(t, D2, 0.35)));
      text('100 PULL-UPS A DAY', W / 2, hy + 92, 30, 800, 'rgba(255,255,255,.8)', 7, pa);
      counter(t, prog(t, 0.2, 0.5) * (t < 24.6 ? 1 : 1 - prog(t, 24.6, 24.9)));
      bigCaption([['THEY', '#fff', 96], ['LAUGHED.', RED, 96]], 1.0, 4.85, t);
      bigCaption([['HE CAME', '#fff', 92], ['BACK.', RED, 92]], 5.1, 7.25, t);
      bigCaption([['AND', '#fff', 92], ['BACK.', RED, 92]], 7.4, 9.55, t);
      bigCaption([['THEY GOT', '#fff', 92], ['QUIET.', RED, 92]], 9.7, 11.85, t);
      bigCaption([['THEY', '#fff', 92], ['STARED.', RED, 92]], 12.0, 14.15, t);
      bigCaption([['THEY', '#fff', 92], ['LEFT.', RED, 92]], 14.3, 16.45, t);
      bigCaption([['HE', '#fff', 92], ['STAYED.', RED, 92]], 16.6, 18.95, t);
      bigCaption([['ALONE.', '#fff', 96]], 19.2, 21.0, t);
      bigCaption([['ONE', '#fff', 96], ['MORE.', RED, 96]], 21.1, 22.75, t);
      bigCaption([['100.', RED, 170]], 23.85, 24.5, t, 430);
      bigCaption([["NOBODY'S", '#fff', 92], ['LAUGHING', RED, 96], ['NOW.', RED, 96]], 24.7, 26.95, t, 400);
      if (!TT) text('EVERYONE QUITS. ONE STAYS.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.85 * pulse(t, D2, 0.3));
    for (const S of SHOTS.slice(2)) overlay('#fff', 0.22 * pulse(t, S.t0, 0.12));
    overlay('#ff2a3d', 0.22 * pulse(t, 23.85, 0.2));
  }
  // final card
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('They laughed on Day 1.', W / 2, 860 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('LET THEM', 1, 0); octx.fillText('LAUGH.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
