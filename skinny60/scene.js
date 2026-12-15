// ================= THEY CALLED HIM SKINNY — one year of pull-ups, 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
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
const SHAME = { lean: 0.12, head: 0.45, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.05, 0.1, 0], aR: [0.05, 0.05, 0.1, 0] };

// ---------- shots ----------
const SHOTS = [
  { t0: 0, t1: 6, day: 1, r0: 0, r1: 0, per: 1.6, modes: ['point', 'laugh', 'belly', 'point', 'laugh'], bub: ['SKINNY', 'HAHA', 'NOODLE ARMS', 'LOL', 'GO HOME'], cam: { cp: [0, 1.45, 6.6], look: [0, 1.8, 0], fov: 34, push: 0.8 } },
  { t0: 6, t1: D1, day: 1, r0: 0, r1: 1, per: 1.6, modes: ['belly', 'laugh', 'point', 'laugh', 'belly'], bub: [null, 'TOOTHPICK', null, 'ZERO!', null], cam: { cp: [0.75, 0.6, 4.8], look: [0, 1.8, 0], fov: 40, push: 0.5 } },
  { t0: D1, t1: 14.7, day: 2, r0: 1, r1: 2, per: 1.1, modes: ['laugh', 'point', 'laugh', 'belly', 'point'], bub: ['AGAIN?', null, 'LOL', null, null], cam: { cp: [0.75, 0.45, 5.0], look: [0, 1.8, 0], fov: 40, push: 0.4 } },
  { t0: 14.7, t1: 17.4, day: 14, r0: 2, r1: 4, per: 0.95, modes: ['laugh', 'stare', null, 'point', 'cross'], bub: [null, null, null, 'STILL?', null], cam: { cp: [-1.5, 1.4, 5.6], look: [0, 1.67, 0], fov: 36, push: 0.4 } },
  { t0: 17.4, t1: 20.1, day: 40, r0: 4, r1: 7, per: 0.85, modes: [null, 'cross', null, 'stare', 'cross'], bub: [], cam: { cp: [0.25, 1.55, 3.6], look: [0, 1.92, 0], fov: 38, push: 0.3 } },
  { t0: 20.1, t1: 22.8, day: 80, r0: 7, r1: 11, per: 0.8, modes: ['stare', null, 'stare', null, 'cross'], bub: [], cam: { cp: [1.5, 1.3, 5.6], look: [-0.1, 1.63, 0], fov: 36, push: 0.4 } },
  { t0: 22.8, t1: 25.5, day: 130, r0: 11, r1: 15, per: 0.75, modes: ['stare', null, null, 'stare', null], bub: [], cam: { cp: [-0.6, 0.8, 3.9], look: [0, 1.73, 0], fov: 42, push: 0.35 } },
  { t0: 25.5, t1: 28.2, day: 180, r0: 15, r1: 19, per: 0.72, modes: ['walk', null, null, null, null], bub: [], cam: { cp: [0, 2.5, 6.8], look: [0, 1.5, 0], fov: 36, push: 0.5 } },
  { t0: 28.2, t1: 30.9, day: 230, r0: 19, r1: 23, per: 0.7, modes: [null, null, null, null, null], bub: [], cam: { cp: [0.75, 0.45, 5.0], look: [0, 1.8, 0], fov: 40, push: 0.4 } },
  { t0: 30.9, t1: 33.6, day: 280, r0: 23, r1: 26, per: 0.68, modes: [null, null, null, null, null], bub: [], cam: { cp: [-1.5, 1.4, 5.6], look: [0, 1.67, 0], fov: 36, push: 0.4 } },
  { t0: 33.6, t1: 36, day: 320, r0: 26, r1: 28, per: 0.66, modes: [null, null, null, null, null], bub: [], cam: { cp: [0.25, 1.55, 3.6], look: [0, 1.92, 0], fov: 38, push: 0.3 } },
];
const LOW = 36;
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1);
function dayAt(t) { if (t < LOW) return shotAt(t).day; if (t < D2) return 364; return 365; }

// ---------- outdoor workout park ----------
// time of day (hours) across the video: sunrise -> noon -> sunset -> night
function hourAt(t) {
  if (t < D1) return lerp(5.9, 7.2, t / D1);
  if (t < LOW) return lerp(8.0, 19.6, Math.pow(prog(t, D1, LOW), 0.95));
  if (t < D2) return lerp(21.6, 23.2, prog(t, LOW, D2));
  return 23.5;
}
const SKY = [[5.5, '#1b2240', '#d77a58'], [6.5, '#3d5f9e', '#ffb48a'], [8, '#4f86cc', '#ffe0b8'], [12, '#3c86da', '#cfe7ff'], [16, '#3a74c4', '#ffe2a8'], [18.3, '#30508f', '#ff9a5a'], [19.4, '#1f2556', '#ff6a4a'], [20.4, '#0d1030', '#4a2c58'], [22, '#04060f', '#0c1226'], [24, '#03050c', '#0a0f20']];
const hx = h => new THREE.Color(h);
function skyAt(h) { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < h) i++; const [h0, a0, b0] = SKY[i], [h1, a1, b1] = SKY[i + 1]; const f = clamp((h - h0) / (h1 - h0)); return [hx(a0).lerp(hx(a1), f), hx(b0).lerp(hx(b1), f)]; }
const night = h => clamp((h - 18.8) / 1.6) ;
const sunElev = h => Math.sin(Math.PI * clamp((h - 5.8) / 13.6));
// background sky (redrawn each frame): gradient, sun/moon, stars, clouds, far skyline
const skyCv = document.createElement('canvas'); skyCv.width = 540; skyCv.height = 960; const skyTex = new THREE.CanvasTexture(skyCv); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;
const STARS = Array.from({ length: 160 }, () => [Math.random(), Math.random() * 0.6, 0.4 + Math.random() * 1.2, Math.random()]);
const CLOUDS = Array.from({ length: 7 }, (_, i) => [Math.random(), 0.08 + Math.random() * 0.3, 60 + Math.random() * 90, 0.5 + Math.random() * 0.5]);
const FAR = Array.from({ length: 26 }, (_, i) => [i / 26 - 0.02, 0.06 + Math.random() * 0.16, 0.03 + Math.random() * 0.03]);
function drawSky(h, t) {
  const g = skyCv.getContext('2d'), w = 540, hh = 960; const [top, hor] = skyAt(h); const nt = night(h);
  const gr = g.createLinearGradient(0, 0, 0, hh * 0.72); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(1, '#' + hor.getHexString()); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
  if (nt > 0) for (const [x, y, r, p] of STARS) { g.globalAlpha = nt * (0.5 + 0.5 * Math.sin(t * 3 + p * 20)); g.fillStyle = '#fff'; g.fillRect(x * w, y * hh, r, r); }
  g.globalAlpha = 1;
  // sun / moon
  const se = sunElev(h); if (se > -0.05 && h < 20) { const sx = w * lerp(0.15, 0.85, clamp((h - 6) / 13)), sy = hh * (0.66 - 0.5 * se);
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 160); sg.addColorStop(0, 'rgba(255,240,200,0.95)'); sg.addColorStop(0.12, 'rgba(255,214,150,0.55)'); sg.addColorStop(1, 'rgba(255,180,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, hh);
    g.fillStyle = '#fff6df'; g.beginPath(); g.arc(sx, sy, 16, 0, 7); g.fill(); }
  if (nt > 0.3) { g.globalAlpha = nt; const mx = w * 0.72, my = hh * 0.16; const mg = g.createRadialGradient(mx, my, 0, mx, my, 90); mg.addColorStop(0, 'rgba(200,215,255,0.5)'); mg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, hh);
    g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(mx, my, 18, 0, 7); g.fill(); g.fillStyle = '#' + top.getHexString(); g.beginPath(); g.arc(mx + 8, my - 5, 16, 0, 7); g.fill(); g.globalAlpha = 1; }
  // clouds drift
  for (const [x, y, cw, a] of CLOUDS) { const cx = ((x + t * 0.006) % 1.3 - 0.15) * w, cy = y * hh; const lit = hx('#ffffff').lerp(hor, 0.45).lerp(hx('#1a1f33'), nt * 0.85);
    g.globalAlpha = a * (0.55 - 0.25 * nt); g.fillStyle = '#' + lit.getHexString(); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + (k - 2) * cw * 0.28, cy + Math.abs(k - 2) * 4, cw * 0.32, cw * 0.14, 0, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  // far skyline silhouette with lit windows at night
  const sil = hx('#2a3550').lerp(hor, 0.35).lerp(hx('#05070d'), nt * 0.8); g.fillStyle = '#' + sil.getHexString();
  for (const [x, bh, bw] of FAR) { g.fillRect(x * w, hh * (0.72 - bh), bw * w + 1, hh * bh + 300); }
  if (nt > 0) { g.fillStyle = `rgba(255,205,120,${0.8 * nt})`; for (let i = 0; i < FAR.length; i++) { const [x, bh, bw] = FAR[i]; for (let k = 0; k < 9; k++) if (rnd(i * 13 + k) > 0.45) g.fillRect(x * w + 2 + rnd(i * 7 + k) * (bw * w - 4), hh * (0.72 - bh) + 4 + rnd(i * 3 + k * 5) * hh * bh * 0.9, 2, 2); } }
  skyTex.needsUpdate = true;
  return { top, hor, nt, se };
}
const grassTex = noiseTex('#3d5a2c', 26000, 0.22); grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(14, 14);
const rubberTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a3c42'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#36383e' : '#404249'; g.fillRect(i * 128 + 1, j * 128 + 1, 126, 126); }
  for (let i = 0; i < 26000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
rubberTex.wrapS = rubberTex.wrapT = THREE.RepeatWrapping; rubberTex.repeat.set(3, 2);
const asphaltTex = noiseTex('#2c2d31', 22000, 0.16); asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping; asphaltTex.repeat.set(10, 1);
const hemi = new THREE.HemisphereLight(0xbcd4ff, 0x3a3420, 0.6); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1dc, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const moonL = new THREE.DirectionalLight(0x8fa6ff, 0); moonL.position.set(-6, 10, 4); scene.add(moonL);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), std(0xffffff, 0.95, 0, { map: grassTex })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
const groundM = std(0xffffff, 0.9, 0, { map: rubberTex });
const pad = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 5), groundM); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.012, -0.6); pad.receiveShadow = true; scene.add(pad);
const curbM = std(0x8a8a8e, 0.8);
box(7.7, 0.06, 0.1, curbM, 0, 0.03, -3.1); box(7.7, 0.06, 0.1, curbM, 0, 0.03, 1.9); box(0.1, 0.06, 5.0, curbM, -3.8, 0.03, -0.6); box(0.1, 0.06, 5.0, curbM, 3.8, 0.03, -0.6);
const path = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.6), std(0xffffff, 0.8, 0, { map: asphaltTex })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.008, 3.4); path.receiveShadow = true; scene.add(path);
// equipment (powder-coated steel)
const metal = std(0xb9bcc4, 0.28, 0.9), steelG = std(0x1f3a2e, 0.45, 0.6), dark = std(0x222228, 0.6, 0.4);
const post = (x, z, hgt, r = 0.05, m = steelG) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.1, hgt, 14), m); c.position.set(x, hgt / 2, z); c.castShadow = true; c.receiveShadow = true; scene.add(c); return c; };
const rod = (x0, y0, z0, x1, y1, z1, r = 0.022, m = metal) => { const v = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 12), m); c.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); c.castShadow = true; scene.add(c); return c; };
post(-0.78, -0.05, 2.35, 0.055); post(0.78, -0.05, 2.35, 0.055); rod(-0.85, BAR_Y, 0, 0.85, BAR_Y, 0, 0.022); rod(-0.78, BAR_Y, -0.05, -0.78, BAR_Y, 0, 0.03, steelG); rod(0.78, BAR_Y, -0.05, 0.78, BAR_Y, 0, 0.03, steelG);
for (const x of [-0.78, 0.78]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), steelG); cap.position.set(x, 2.35, -0.05); scene.add(cap); }
// high bar + low bar to the side
post(1.7, -1.2, 2.6, 0.05); post(2.9, -1.2, 2.6, 0.05); rod(1.7, 2.5, -1.2, 2.9, 2.5, -1.2); post(3.3, -1.2, 1.4, 0.045); rod(2.9, 1.3, -1.2, 3.3, 1.3, -1.2);
// parallel (dip) bars
for (const z of [-2.0, -1.55]) { post(-2.2, z, 1.2, 0.045); post(-1.2, z, 1.2, 0.045); rod(-2.25, 1.2, z, -1.15, 1.2, z, 0.028); }
// monkey bars ladder in the back
for (const x of [-2.9, 2.2]) for (const z of [-2.75, -2.35]) post(x, z, 2.3, 0.05);
rod(-2.9, 2.3, -2.75, 2.2, 2.3, -2.75, 0.03, steelG); rod(-2.9, 2.3, -2.35, 2.2, 2.3, -2.35, 0.03, steelG);
for (let x = -2.7; x < 2.1; x += 0.3) rod(x, 2.3, -2.75, x, 2.3, -2.35, 0.016);
// bench + trash bin
box(1.4, 0.06, 0.4, std(0x6b4a2e, 0.8), 1.9, 0.45, 1.25); box(1.4, 0.05, 0.08, std(0x6b4a2e, 0.8), 1.9, 0.72, 1.07);
for (const x of [1.3, 2.5]) box(0.06, 0.45, 0.36, dark, x, 0.225, 1.25);
const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.7, 14), steelG); bin.position.set(-2.6, 0.35, 1.3); bin.castShadow = true; scene.add(bin);
// fence
for (let x = -3.8; x <= 3.81; x += 0.95) post(x, -3.25, 1.1, 0.025, dark);
rod(-3.8, 1.05, -3.25, 3.8, 1.05, -3.25, 0.018, dark); rod(-3.8, 0.55, -3.25, 3.8, 0.55, -3.25, 0.014, dark);
// tracker poster on a notice board
const posterCv = document.createElement('canvas'); posterCv.width = 512; posterCv.height = 680; const posterTex = new THREE.CanvasTexture(posterCv); posterTex.colorSpace = THREE.SRGBColorSpace;
let posterDay = -1;
function drawPoster(day) {
  if (day === posterDay) return; posterDay = day; const g = posterCv.getContext('2d');
  g.fillStyle = '#ece4d2'; g.fillRect(0, 0, 512, 680); g.fillStyle = '#16161a'; g.font = '900 64px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('PULL-UPS', 256, 82);
  g.fillStyle = '#d11f30'; g.font = '800 26px Inter, sans-serif'; g.fillText('EVERY DAY  ·  1 YEAR', 256, 124);
  const done = Math.floor(52 * (day - 1) / 364);
  for (let i = 0; i < 52; i++) { const c = i % 8, r = Math.floor(i / 8), x = 34 + c * 56, y = 160 + r * 66; g.strokeStyle = '#8a8478'; g.lineWidth = 2; g.strokeRect(x, y, 48, 58);
    if (i < done || day >= 365) { g.strokeStyle = '#d11f30'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 10, y + 12); g.lineTo(x + 38, y + 46); g.moveTo(x + 38, y + 12); g.lineTo(x + 10, y + 46); g.stroke(); } }
  g.fillStyle = '#16161a'; g.font = '800 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('52 WEEKS', 256, 652);
  posterTex.needsUpdate = true;
}
post(-1.55, -0.85, 1.4, 0.035, dark); box(0.78, 0.98, 0.04, std(0x3b2b1e, 0.8), -1.55, 1.75, -0.86);
const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), std(0xffffff, 0.85, 0, { map: posterTex })); poster.position.set(-1.55, 1.75, -0.835); poster.receiveShadow = true; scene.add(poster);
// trees (low-poly)
const trunkM = std(0x4a3426, 0.9), leafM = std(0x3f6b33, 0.85, 0, { flatShading: true }), leafM2 = std(0x4f7d3a, 0.85, 0, { flatShading: true });
const TREES = [[-5.5, -5], [-3.6, -6.5], [-7.5, -8], [4.6, -5.2], [6.8, -7], [2.6, -8.5], [-1.2, -9.5], [8.5, -4], [-8.8, -3.5], [0.8, -12], [-11, -10], [11, -11], [-5, -14], [5.5, -15], [-14, -6], [14, -7]];
for (const [x, z] of TREES) { const s = 0.8 + Math.random() * 0.6; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.14 * s, 2.2 * s, 7), trunkM); tr.position.set(x, 1.1 * s, z); tr.castShadow = true; scene.add(tr);
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 - k * 0.15) * s, 0), k % 2 ? leafM2 : leafM); c.position.set(x + (Math.random() - 0.5) * 0.5 * s, (2.3 + k * 0.6) * s, z + (Math.random() - 0.5) * 0.5 * s); c.rotation.set(Math.random(), Math.random(), Math.random()); c.castShadow = true; scene.add(c); } }
// apartment blocks with windows (lit at night)
const winCv = (seed) => canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 10; y += 30) for (let x = 12; x < w - 12; x += 30) if (Math.random() < 0.42) { g.fillStyle = Math.random() < 0.75 ? '#ffcf80' : '#9fd0ff'; g.fillRect(x, y, 16, 18); } });
const bodyTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#c9bfb0'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 10; y += 30) for (let x = 12; x < w - 12; x += 30) { g.fillStyle = '#4a5664'; g.fillRect(x, y, 16, 18); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 16, 3); } for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const BLD = [[-26, -40, 10, 14, 0xc9bfb0], [-13, -46, 11, 20, 0xb8b2a8], [0, -50, 10, 16, 0xd0c4b2], [12, -44, 11, 13, 0xbab6ad], [25, -40, 10, 17, 0xc4baa8], [-38, -36, 10, 11, 0xc9c0b0], [37, -36, 10, 12, 0xbfb6a6]];
const winMats = [];
for (const [x, z, w, h, c] of BLD) { const em = winCv(); const m = new THREE.MeshStandardMaterial({ color: c, map: bodyTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0 }); winMats.push(m);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), m); b.position.set(x, h / 2, z); b.receiveShadow = true; scene.add(b); box(w + 0.2, 0.4, 6.2, dark, x, h + 0.2, z); }
// street lamps
const LAMPS = [[-3.3, 2.4], [3.4, 2.4], [0.0, -3.7]]; const lampBulbs = [], lampLights = [];
for (const [x, z] of LAMPS) { post(x, z, 3.6, 0.05, dark); rod(x, 3.55, z, x + (x < 0 ? 0.5 : x > 0 ? -0.5 : 0.0), 3.65, z + (x === 0 ? 0.5 : 0), 0.03, dark);
  const hx2 = x + (x < 0 ? 0.5 : x > 0 ? -0.5 : 0), hz = z + (x === 0 ? 0.5 : 0); const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.14, 12), dark); head.position.set(hx2, 3.62, hz); scene.add(head);
  const bm = new THREE.MeshBasicMaterial({ color: 0x332a1e }); const bulbL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12), bm); bulbL.position.set(hx2, 3.54, hz); scene.add(bulbL); lampBulbs.push(bm);
  const pl = new THREE.PointLight(0xffc27a, 0, 9, 1.4); pl.position.set(hx2, 3.4, hz); scene.add(pl); lampLights.push(pl); }
const spot = new THREE.SpotLight(0xffd8a8, 0, 12, 0.45, 0.6, 1.2); spot.position.set(0.3, 3.5, 0.6); spot.target.position.set(0, 1.4, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
const rim = new THREE.PointLight(0xff2a3d, 6, 5, 1.6); rim.position.set(0, 1.7, -0.9); scene.add(rim);
// birds in the morning sky (2D)
function birds(t, k) { if (k <= 0) return; octx.save(); octx.globalAlpha = k * 0.75; octx.strokeStyle = '#1a1c22'; octx.lineWidth = 3; octx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = ((rnd(i) * 1.4 + t * (0.03 + rnd(i + 4) * 0.02)) % 1.3 - 0.15) * W, y = 300 + rnd(i + 2) * 380 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 12 + i * 2) * 8, s = 10 + rnd(i + 7) * 8;
    octx.beginPath(); octx.moveTo(x - s, y - f); octx.quadraticCurveTo(x - s * 0.4, y - 6, x, y); octx.quadraticCurveTo(x + s * 0.4, y - 6, x + s, y - f); octx.stroke(); } octx.restore(); }
// chalk puff when he grabs the bar
function chalk(t, t0, k = 1) { const d = t - t0; if (d < 0 || d > 0.8) return; octx.save();
  for (const s of ['L', 'R']) { const hp = scr(hero.arms[s].hand); for (let i = 0; i < 14; i++) { const a = rnd(i + (s === 'L' ? 0 : 40)) * Math.PI * 2, r = (20 + 90 * rnd(i + 9)) * easeOut(d / 0.8);
    octx.globalAlpha = k * 0.55 * (1 - d / 0.8); octx.fillStyle = '#f4f4f6'; octx.beginPath(); octx.arc(hp.x + Math.cos(a) * r, hp.y + Math.sin(a) * r * 0.6 - d * 40, 6 + 10 * rnd(i + 3) * d, 0, 7); octx.fill(); } }
  octx.restore(); }
// breath vapor at night
function vapor(t, k) { if (k <= 0) return; const hd = scr(hero.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i / 4) % 1; octx.globalAlpha = k * 0.25 * Math.sin(ph * Math.PI); octx.fillStyle = '#dfe6ff'; octx.beginPath(); octx.arc(hd.x + 40 + ph * 90, hd.y + 30 - ph * 60, 14 + ph * 30, 0, 7); octx.fill(); }
  octx.restore(); }
function clockStr(h) { const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); const ap = hh < 12 ? 'AM' : 'PM'; const h12 = hh % 12 === 0 ? 12 : hh % 12; return `${h12}:${String(mm).padStart(2, '0')} ${ap}`; }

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
  hero.root.visible = true; const day = dayAt(t); setBulk(hero, 0.9 * Math.pow((day - 1) / 364, 0.7));
  if (t < D1) { // day 1: can't do a single one... until the very end
    if (t < 7.6) { const u = (t / 1.6) % 1; hangAt(cyc(u) * 0.42, 1.0, t); return; }
    if (t < 9.8) { const f = prog(t, 7.6, 7.9); const p = f < 1 ? mixPose(HANG, { ...STAND, L: [0.6, -1.2, 0.1], R: [0.6, -1.2, 0.1], py: -0.18 }, f) : breathe(mixPose(STAND, SHAME, ease(prog(t, 7.9, 8.4))), t);
      applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, f < 1 ? lerp(0.82, 0, f * f) : 0, 0.15); return; }
    if (t < 10.2) { hangAt(0, 0.5, t); return; }
    hangAt(t < 11.4 ? lerp(0, 1, ease(prog(t, 10.2, 11.4))) : lerp(1, 0.9, prog(t, 11.4, 12)), 1.6 * (t < 11.4 ? 1 : 0.3), t); return; }
  if (t < LOW) { const S = shotAt(t); const u = ((t - S.t0) / S.per) % 1; hangAt(cyc(u), 0.15, t); return; }
  if (t < D2) { // low point: night, rain, slow, stuck halfway on the last one
    if (t < 42.6) { const u = ((t - LOW) / 1.6) % 1; hangAt(cyc(u) * 0.97, 0.8 + 0.6 * prog(t, LOW, 42.6), t); return; }
    hangAt(lerp(0, 0.55, ease(prog(t, 42.6, 43.2))) - 0.04 * Math.sin(t * 9), 1.8, t); return; }
  if (t < 45.6) { const a = D2; let c; if (t < a + 0.3) c = lerp(0.55, 1, easeOut(prog(t, a, a + 0.3))); else if (t < a + 0.55) c = lerp(1, 0.05, ease(prog(t, a + 0.3, a + 0.55))); else if (t < a + 0.85) c = lerp(0.05, 1, easeOut(prog(t, a + 0.55, a + 0.85)));
    else if (t < a + 1.1) c = lerp(1, 0.05, ease(prog(t, a + 0.85, a + 1.1))); else c = lerp(0.05, 1, easeOut(prog(t, a + 1.1, a + 1.4))); hangAt(c, 0, t); return; }
  const f = prog(t, 45.6, 45.9); const fl = ease(prog(t, 46.0, 46.5)) * (1 - ease(prog(t, 51.8, 52.3))); const vic = ease(prog(t, 52.3, 52.7));
  const p = f < 1 ? mixPose(HANG, { ...STAND, L: [0.6, -1.2, 0.1], R: [0.6, -1.2, 0.1], py: -0.18 }, f) : breathe(mixPose(mixPose({ ...STAND, py: -0.15, L: [0.5, -1.0, 0.1], R: [0.5, -1.0, 0.1] }, FLEX, fl), VICTORY, vic), t);
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, f < 1 ? lerp(0.82, 0, f * f) : 0, 0.15);
}
const bubbles = [];
function laugherAt(i, t) {
  const ch = laughers[i]; ch.tag = null; bubbles[i] = null;
  if (t >= 46.2 && t < CARD) { const [x, z] = LFIN[i]; ch.root.visible = true; const w = prog(t, 46.2 + i * 0.15, 47.6 + i * 0.15); const sx = x < 0 ? -4.2 : 4.2;
    if (w < 1) { applyPose(ch, gaitPose(t * 1.6 + i, false)); standAt(ch, [lerp(sx, x, w), 0, lerp(2.6, z, w)], [x - sx, 0, z - 2.6]); return; }
    applyPose(ch, breathe(STARE, t + i, 0.4)); standAt(ch, [x, 0, z], [-x * 0.6, 0, 1.4]);
    const B = ['...', 'BRO?!', '...', 'NO WAY', '...']; if (t > 48.2 + i * 0.25) bubbles[i] = { s: B[i], t0: 48.2 + i * 0.25 }; return; }
  const S = t < LOW ? shotAt(t) : null; const mode = S ? S.modes[i] : null;
  if (!mode) { ch.root.visible = false; return; }
  ch.root.visible = true; let [x, z] = LPOS[i]; const lt = t * 1 + i * 0.37;
  const bob = Math.abs(Math.sin(lt * 9)); let p;
  if (mode === 'point') p = { ...POINT, lean: POINT.lean - 0.05 * bob, head: POINT.head - 0.08 * bob, py: -0.02 * bob };
  else if (mode === 'laugh') p = { ...LAUGHB, lean: LAUGHB.lean - 0.07 * bob, py: -0.02 * bob };
  else if (mode === 'belly') p = { ...BELLY, lean: BELLY.lean + 0.08 * bob, py: -0.03 * bob };
  else if (mode === 'cross') p = breathe(CROSS, lt, 0.5);
  else if (mode === 'stare') p = breathe(STARE, lt, 0.5);
  else if (mode === 'walk') { const w = prog(t, S.t0 + 0.4, S.t1 - 0.1); x = lerp(x, -4.2, w); z = lerp(z, 2.6, w); p = gaitPose(t * 1.6, false); standAt(ch, [x, 0, z], [-4.2 - LPOS[i][0], 0, 2.6 - LPOS[i][1]]); applyPose(ch, p); return; }
  applyPose(ch, p);
  const dx = HERO[0] - x, dz = HERO[2] - z; standAt(ch, [x, 0, z], [dx, 0, dz + 1.3]);
  const b = S.bub[i]; if (b) { const tb = S.t0 + (S.t0 < D1 ? 0.6 + i * 0.9 : 0.3 + i * 0.12); if (t > tb) bubbles[i] = { s: b, t0: tb }; }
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
  if (t < D1) return t < 11.4 ? 0 : 1;
  if (t < LOW) { const S = shotAt(t); return Math.round(lerp(S.r0, S.r1, Math.pow(prog(t, S.t0 + 0.1, S.t1 - 0.3), 0.8))); }
  if (t < D2) return t < 37.6 ? 28 : t < 39.2 ? 29 : 30;
  return t < D2 + 0.3 ? 30 : t < D2 + 0.85 ? 31 : t < D2 + 1.4 ? 32 : 33;
}
function counter(t, alpha) {
  if (alpha <= 0) return; const r = repsAt(t), x = 70, y = 1345; const done = t >= D2 + 1.4; const bump = 1 + 0.18 * pulse(t, Math.floor(t * 8) / 8, 0.06) * (t > D1 && t < LOW ? 1 : 0) + 0.3 * pulse(t, 11.4, 0.3) + 0.3 * pulse(t, D2 + 1.4, 0.25);
  octx.save(); octx.globalAlpha = alpha; octx.fillStyle = 'rgba(6,6,8,.82)'; octx.strokeStyle = done ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.25)'; octx.lineWidth = 3;
  if (done) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(x, y - 95, 330, 170, 22); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('MAX PULL-UPS', x + 30, y - 56, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'left');
  octx.save(); octx.translate(x + 30, y + 18); octx.scale(bump, bump); text(String(r), 0, 0, 104, 900, done ? '#ff2a3d' : r === 0 ? '#9a9da4' : '#fff', 0, 1, 'left', done ? 'rgba(255,42,61,.9)' : null); octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.12)'; octx.fillRect(x + 30, y + 62, 270, 6); octx.fillStyle = '#ff2a3d'; octx.fillRect(x + 30, y + 62, 270 * Math.min(1, r / 33), 6);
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

function camAt(t) {
  if (t < LOW) { const S = shotAt(t), c = S.cam, u = prog(t, S.t0, S.t1); const cp = [...c.cp]; const dir = [c.look[0] - cp[0], c.look[1] - cp[1], c.look[2] - cp[2]], L = Math.hypot(...dir);
    for (let k = 0; k < 3; k++) cp[k] += dir[k] / L * c.push * u; return { cp, look: c.look, fov: c.fov }; }
  if (t < D2) { const u = ease(prog(t, LOW, D2)); return { cp: [lerp(-0.4, 0.15, u), lerp(1.5, 1.7, u), lerp(5.4, 3.8, u)], look: [0, lerp(1.7, 1.8, u), 0], fov: 38 }; }
  if (t < 45.6) { const u = prog(t, D2, 45.6); return { cp: [lerp(0.6, 0.45, u), lerp(0.6, 0.75, u), lerp(3.6, 3.3, u)], look: [0, 1.9, 0], fov: 44 }; }
  const u = ease(prog(t, 45.6, 47.6)), o = 0.6 * Math.sin((t - 47.6) * 0.35) * prog(t, 47.6, 50); return { cp: [lerp(0.4, 0, u) + o, lerp(1.0, 1.4, u), lerp(3.4, 6.6, u)], look: [0, lerp(1.0, 1.25, u), -0.2], fov: 38 };
}
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const low = prog(t, LOW, LOW + 0.6) * (t < D2 ? 1 : 0), fin = t >= D2 ? 1 : 0, TOPR = D2 + 1.4;
  if (t < CARD) {
    heroAt(t); laughers.forEach((_, i) => laugherAt(i, t)); drawPoster(dayAt(t));
    const h = hourAt(t), sk = drawSky(h, t), nt = sk.nt, se = Math.max(0, sk.se);
    const az = lerp(-1.2, 1.2, clamp((h - 6) / 13)); key.position.set(Math.sin(az) * 14, 1.5 + se * 14, 6 + Math.cos(az) * 3); key.target.position.set(0, 0, 0);
    key.color.copy(hx('#ffb27a').lerp(hx('#fff4e2'), clamp(se * 1.6))); key.intensity = 2.4 * clamp(se * 3) * (1 - 0.7 * low);
    hemi.color.copy(sk.top).lerp(hx('#ffffff'), 0.35); hemi.groundColor.copy(hx('#3a3420')).lerp(hx('#0a0c12'), nt); hemi.intensity = lerp(0.75, 0.22, nt) * (1 - 0.3 * low);
    moonL.intensity = 0.35 * nt;
    const lampOn = clamp((h - 19.0) / 0.8); lampLights.forEach(l => l.intensity = 7 * lampOn); lampBulbs.forEach(m => m.color.copy(hx('#332a1e').lerp(hx('#ffe0a8'), lampOn)));
    spot.intensity = 26 * lampOn + 10 * fin; winMats.forEach(m => m.emissiveIntensity = 0.8 * nt);
    rim.intensity = 4 + 4 * nt + 4 * low + 12 * fin * (0.6 + 0.4 * pulse(t, TOPR, 0.6));
    groundM.roughness = lerp(0.9, 0.35, low); grass.material.roughness = lerp(0.95, 0.5, low);
    scene.fog.color.copy(sk.hor).lerp(hx('#05070d'), nt * 0.6); scene.fog.density = 0.016 + 0.02 * low;
    renderer.toneMappingExposure = lerp(1.25, 1.45, nt);
    const cam = camAt(t); const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.4) + 0.04 * pulse(t, TOPR, 0.3) + 0.008 * low; const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
    bloom.strength = 0.5 + 0.35 * fin;
    composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    rainOverlay(t, low * 0.9); birds(t, (1 - prog(t, 9, 12)) * (t < D1 ? 1 : 0)); for (const S of SHOTS) chalk(t, S.t0 + 0.02, S.t0 < D1 ? 1 : 0.7); chalk(t, 10.2, 1); chalk(t, D2, 1.2);
    vapor(t, nt * (t < 45.6 ? 1 : 0.6));
    sparks(t, fin * 1.3 + (t > D1 && t < LOW ? 0.35 : 0));
    hero.glowK = 0.45 + 0.4 * fin;
    drawSticks([hero, ...laughers], null, t);
    sweat(t, low + (t < D1 ? 0.6 : 0));
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.35 + 0.25 * nt + 0.2 * low})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (low > 0) overlay('#0a1530', 0.18 * low);
    if (!CLEAN) {
      bubbles.forEach((b, i) => { if (b && laughers[i].root.visible) bubble(laughers[i], b, t); });
      const hy = TT ? 230 : 190; const pa = prog(t, 0.05, 0.35); const day = dayAt(t);
      pill(`DAY ${day}`, hy, day === 365, pa, (t > D1 && t < LOW ? 1 + 0.08 * pulse(t, shotAt(t).t0, 0.2) : 1) * (1 + 0.18 * pulse(t, D2, 0.35)), day >= 100 ? 360 : 330);
      text(`PULL-UPS EVERY DAY  ·  ${clockStr(hourAt(t))}`, W / 2, hy + 92, 30, 800, 'rgba(255,255,255,.85)', 6, pa);
      counter(t, prog(t, 0.2, 0.5) * (t < 46 ? 1 : 1 - prog(t, 46, 46.3)));
      const C = [[[['THEY CALLED HIM', '#fff', 84], ['SKINNY.', RED, 120]], 1.0, 5.8], [[["HE COULDN'T DO", '#fff', 80], ['ONE PULL-UP.', RED, 92]], 6.0, 9.7], [[['BUT HE TRIED.', '#fff', 92]], 10.0, 11.3], [[['ONE.', RED, 150]], 11.4, 11.9],
        [[['HE CAME', '#fff', 92], ['BACK.', RED, 92]], 12.1, 14.6], [[['AND', '#fff', 92], ['BACK.', RED, 92]], 14.8, 17.3], [[['THEY GOT', '#fff', 92], ['QUIET.', RED, 92]], 17.5, 20.0], [[['THEY', '#fff', 92], ['STARED.', RED, 92]], 20.2, 22.7],
        [[['DAY AFTER', '#fff', 92], ['DAY.', RED, 92]], 22.9, 25.4], [[['THEY', '#fff', 92], ['LEFT.', RED, 92]], 25.6, 28.1], [[['HE', '#fff', 92], ['STAYED.', RED, 92]], 28.3, 30.8], [[['NO CROWD.', '#fff', 92], ['NO EXCUSES.', RED, 92]], 31.0, 33.4],
        [[['JUST', '#fff', 92], ['REPS.', RED, 92]], 33.6, 35.9], [[['ALONE.', '#fff', 96]], 36.2, 39.8], [[['IN THE RAIN.', '#fff', 92]], 40.0, 42.4], [[['ONE', '#fff', 96], ['MORE.', RED, 96]], 42.5, 43.75],
        [[['SKINNY?', RED, 150]], 46.6, 49.9], [[['NOT', '#fff', 96], ['ANYMORE.', RED, 110]], 50.0, 52.3], [[["NOBODY'S", '#fff', 92], ['LAUGHING', RED, 96], ['NOW.', RED, 96]], 52.4, 55.9]];
      for (const [l, a, b] of C) bigCaption(l, a, b, t);
      bigCaption([['33.', RED, 170]], TOPR, 46.4, t, 430);
      if (!TT) text('EVERYONE QUITS. ONE STAYS.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.85 * pulse(t, D2, 0.3));
    for (const S of SHOTS.slice(3)) overlay('#fff', 0.22 * pulse(t, S.t0, 0.12));
    overlay('#ff2a3d', 0.22 * pulse(t, TOPR, 0.2) + 0.15 * pulse(t, 11.4, 0.2));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('They called him skinny.', W / 2, 860 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('LET THEM', 1, 0); octx.fillText('LAUGH.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
