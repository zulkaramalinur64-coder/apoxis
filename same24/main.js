import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ================= setup =================
const qs = new URLSearchParams(location.search);
const RW = +(qs.get('w') || 1080), RH = +(qs.get('h') || 1920);
const OUT = document.getElementById('out'); const octx = OUT.getContext('2d');
const SC = +(qs.get('s') || 1), CLEAN = qs.get('clean') === '1', TT = qs.get('tt') === '1'; OUT.width = 1080 * SC; OUT.height = 1920 * SC;
const W = 1080, H = 1920, HALF = 960;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060607);
scene.fog = new THREE.FogExp2(0x060607, 0.02);
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 300);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(RW, RH, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.45, 0.5, 0.88); composer.addPass(bloom); composer.addPass(new OutputPass());
let curHH = -1;
function ensureSize(hh) { if (curHH === hh) return; curHH = hh; const ph = Math.round(RH * hh / H); renderer.setSize(RW, ph, false); composer.setSize(RW, ph); camera.aspect = W / hh; camera.updateProjectionMatrix(); }

// ================= helpers =================
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, t0, d) => t < t0 ? 0 : Math.exp(-(t - t0) / d);
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const std = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
const noiseTex = (base, n = 18000, a = 0.18) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const woodTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a3b30'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#443629' : '#4f4034'; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 64 + 62, w, 2); g.fillRect((i * 173) % w, i * 64, 2, 64); } for (let i = 0; i < 6000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 18, 1); } });
woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(3, 3);
const wallTex = noiseTex('#5a5852', 9000, 0.07); wallTex.repeat.set(2, 1);

// ================= ROOM (two copies: YOU and HIM) =================
const BED = { pel: [-1.95, 0.7, -1.25] };
const SOFA = { pel: [-2.42, 0.54, 1.15] };
const DESK = { pel: [1.75, 0.57, -1.36] };
const NIGHT_PHONE = [-0.95, 0.6, -2.2];
function makeRoom(clean) {
  const R = { g: new THREE.Group() }; const g = R.g; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 5.2), std(0xffffff, 0.75, 0, { map: woodTex })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); floor.receiveShadow = true; g.add(floor);
  const wm = std(0xffffff, 0.95, 0, { map: wallTex, color: clean ? 0xd9d4cb : 0xa7a39b });
  // back wall with window opening x[-1,0.5] y[0.9,2.3]
  box(2.1, 3, 0.12, wm, -2.05, 1.5, -2.56, g); box(2.6, 3, 0.12, wm, 1.8, 1.5, -2.56, g);
  box(1.5, 0.9, 0.12, wm, -0.25, 0.45, -2.56, g); box(1.5, 0.7, 0.12, wm, -0.25, 2.65, -2.56, g);
  box(0.12, 3, 5.2, wm, -3.06, 1.5, 0, g);
  const frameM = std(0xe8e4dc, 0.6); box(1.56, 0.06, 0.2, frameM, -0.25, 0.9, -2.5, g); box(1.56, 0.06, 0.16, frameM, -0.25, 2.3, -2.52, g); box(0.06, 1.4, 0.16, frameM, -0.25, 1.6, -2.52, g);
  box(1.4, 0.04, 0.14, frameM, -0.25, 1.6, -2.52, g);
  R.sky = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: 0x0b1530, fog: false })); R.sky.position.set(-0.25, 1.6, -3.4); g.add(R.sky);
  // city silhouette behind window
  const cityM = new THREE.MeshBasicMaterial({ color: 0x05070c, fog: false });
  for (let i = 0; i < 7; i++) { const bw = 0.35 + rnd(i) * 0.4, bh = 0.4 + rnd(i + 9) * 0.9; const b = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), cityM); b.position.set(-1.4 + i * 0.42, 0.9 + bh / 2, -3.3); g.add(b); }
  // curtains
  const cm = std(clean ? 0x3a4250 : 0x2a2f38, 0.95); R.curL = box(0.8, 1.55, 0.05, cm, -0.65, 1.6, -2.42, g); R.curR = box(0.8, 1.55, 0.05, cm, 0.15, 1.6, -2.42, g);
  box(1.9, 0.03, 0.03, std(0x222222, 0.4, 0.6), -0.25, 2.4, -2.42, g);
  // bed
  const bedF = std(0x2b2622, 0.7); box(1.3, 0.32, 2.1, bedF, -1.95, 0.16, -1.45, g); box(1.3, 0.75, 0.08, bedF, -1.95, 0.55, -2.48, g);
  box(1.22, 0.2, 2.0, std(0xe9e6e0, 0.9), -1.95, 0.42, -1.43, g);
  box(0.75, 0.1, 0.32, std(0xf4f2ee, 0.95), -1.95, 0.57, -2.2, g);
  R.blanket = box(1.24, 0.08, 0.7, std(clean ? 0x34465e : 0x3b3f4a, 0.95), -1.95, 0.56, -0.77, g);
  // nightstand + phone
  box(0.45, 0.56, 0.4, std(0x2f2925, 0.7), -0.95, 0.28, -2.2, g);
  R.phone = box(0.08, 0.012, 0.15, new THREE.MeshStandardMaterial({ color: 0x0b0b0b, emissive: 0x000000, roughness: 0.3 }), NIGHT_PHONE[0], 0.567, NIGHT_PHONE[2], g);
  R.phoneLight = new THREE.PointLight(0x9cc4ff, 0, 1.4, 2); R.phoneLight.position.set(NIGHT_PHONE[0], 0.7, NIGHT_PHONE[2]); g.add(R.phoneLight);
  // desk + laptop + chair
  const dk = std(0x1f1c1a, 0.6); box(1.3, 0.05, 0.7, dk, 1.75, 0.74, -2.1, g); for (const [x, z] of [[1.15, -2.4], [2.35, -2.4], [1.15, -1.8], [2.35, -1.8]]) box(0.05, 0.72, 0.05, dk, x, 0.36, z, g);
  box(0.42, 0.02, 0.3, std(0x9a9ca0, 0.4, 0.6), 1.75, 0.775, -2.15, g);
  R.screen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshBasicMaterial({ color: 0x111111 })); R.screen.position.set(1.75, 0.92, -2.3); R.screen.rotation.x = -0.2; g.add(R.screen);
  R.screenLight = new THREE.PointLight(0xa8c8ff, 0, 1.8, 2); R.screenLight.position.set(1.75, 1.0, -1.9); g.add(R.screenLight);
  const chM = std(0x151515, 0.6); box(0.48, 0.06, 0.46, chM, 1.75, 0.47, -1.32, g); box(0.48, 0.5, 0.05, chM, 1.75, 0.75, -1.1, g); box(0.05, 0.45, 0.05, chM, 1.75, 0.22, -1.32, g);
  // sofa + coffee table
  const so = std(clean ? 0x47505c : 0x4a4640, 0.95); box(0.8, 0.42, 1.9, so, -2.55, 0.21, 1.15, g); box(0.22, 0.5, 1.9, so, -2.88, 0.62, 1.15, g); box(0.8, 0.32, 0.2, so, -2.55, 0.5, 0.15, g); box(0.8, 0.32, 0.2, so, -2.55, 0.5, 2.15, g);
  R.table = new THREE.Group(); g.add(R.table); box(0.55, 0.04, 1.0, std(0x2a2522, 0.5), -1.55, 0.38, 1.15, R.table); box(0.5, 0.36, 0.9, std(0x221e1b, 0.7), -1.55, 0.18, 1.15, R.table);
  // floor lamp
  box(0.04, 1.5, 0.04, std(0x111111, 0.4, 0.6), -2.75, 0.75, 2.45, g);
  R.shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0x000000, side: THREE.DoubleSide })); R.shade.position.set(-2.75, 1.55, 2.45); g.add(R.shade);
  R.lamp = new THREE.PointLight(0xffc98a, 0, 6, 1.6); R.lamp.position.set(-2.7, 1.45, 2.4); g.add(R.lamp);
  // shelf
  box(1.3, 0.04, 0.24, std(0x2a2522, 0.6), 1.75, 1.7, -2.38, g);
  // rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), std(clean ? 0x6b5f55 : 0x4b4642, 1)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.004, 0.5); rug.receiveShadow = true; g.add(rug);
  // dynamic props
  R.items = [];
  if (!clean) {
    const boxM = std(0x8a6b48, 0.9), canM = std(0xb8202c, 0.4, 0.5), can2 = std(0xb9bec4, 0.3, 0.8), clothM = [0x3a4c6a, 0x6a3a3a, 0x2e2e2e, 0x5b6a3a].map(c => std(c, 1));
    const spots = [[-1.55, 0.42, 0.95, 'pizza'], [-1.5, 0.46, 1.35, 'pizza'], [-1.62, 0.5, 1.2, 'pizza'], [-0.9, 0.03, 1.8, 'pizza'], [-1.4, 0.43, 1.55, 'can'], [-1.7, 0.43, 0.8, 'can2'], [-0.6, 0.04, 0.9, 'cloth'], [0.5, 0.04, 1.6, 'cloth'],
      [-1.6, 0.72, -0.6, 'cloth'], [0.2, 0.06, -0.8, 'can'], [-0.4, 0.06, 2.0, 'can2'], [1.0, 0.03, -0.3, 'pizza'], [1.3, 0.04, 1.2, 'cloth'], [-1.2, 0.06, 0.4, 'can'], [0.8, 0.06, 2.1, 'can2'], [-0.95, 0.62, -2.1, 'can'], [1.75, 0.8, -1.95, 'pizza'], [-0.3, 0.03, 0.2, 'pizza']];
    spots.forEach(([x, y, z, k], i) => { let m;
      if (k === 'pizza') { m = box(0.42, 0.05, 0.42, boxM, x, y, z, g); m.rotation.y = rnd(i) * 1.5; }
      else if (k === 'can' || k === 'can2') { m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 14), k === 'can' ? canM : can2); m.position.set(x, y + 0.02, z); if (rnd(i + 4) > 0.5) { m.rotation.z = Math.PI / 2; m.position.y = y - 0.02; } m.castShadow = true; g.add(m); }
      else { m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), clothM[i % 4]); m.scale.set(1.4, 0.25, 1); m.position.set(x, y, z); m.castShadow = true; g.add(m); }
      m.visible = false; R.items.push({ m, th: (i + 0.5) / spots.length }); });
  } else {
    const bookC = [0xb33a3a, 0x2f5d8a, 0xd8c7a0, 0x3d6b4f, 0x222222, 0x8a5a2b, 0xe0e0e0, 0x6a3d7a, 0xc9a227, 0x2c3e50];
    bookC.forEach((c, i) => { const h = 0.2 + rnd(i) * 0.08; const m = box(0.045, h, 0.17, std(c, 0.8), 1.18 + i * 0.06, 1.72 + h / 2, -2.38, g); m.visible = false; R.items.push({ m, th: (i + 1) / 14 }); });
    const gold = std(0xd8a93a, 0.25, 0.9, { emissive: 0x2a1a00 });
    for (let i = 0; i < 2; i++) { const tg = new THREE.Group(); tg.position.set(1.9 + i * 0.28, 1.72, -2.38); g.add(tg); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.06, 16), gold); c1.position.y = 0.03; const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), gold); c2.position.y = 0.11; const c3 = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, 0.12, 20), gold); c3.position.y = 0.22; [c1, c2, c3].forEach(m => { m.castShadow = true; tg.add(m); }); tg.visible = false; R.items.push({ m: tg, th: 0.7 + i * 0.2 }); }
    const frM = std(0x111111, 0.5); for (let i = 0; i < 2; i++) { const f = box(0.4, 0.5, 0.03, frM, 1.3 + i * 0.6, 2.25, -2.48, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), std(0xece6d6, 0.9)); p.position.set(0, 0, 0.02); f.add(p); f.visible = false; R.items.push({ m: f, th: 0.45 + i * 0.25 }); }
    const db = new THREE.Group(); db.position.set(1.7, 0, 0.9); g.add(db); const dm = std(0x151515, 0.5, 0.5);
    for (let i = 0; i < 2; i++) { const b = box(0.32, 0.03, 0.03, dm, 0, 0.07, i * 0.25, db); box(0.04, 0.14, 0.14, dm, -0.14, 0.07, i * 0.25, db); box(0.04, 0.14, 0.14, dm, 0.14, 0.07, i * 0.25, db); }
    db.visible = false; R.items.push({ m: db, th: 0.05 });
    const mat = box(1.8, 0.012, 0.7, std(0x7a1f26, 0.95), 0.65, 0.006, 0.55, g); mat.visible = false; R.items.push({ m: mat, th: 0.02 });
    const plant = new THREE.Group(); plant.position.set(2.6, 0, -1.2); g.add(plant); box(0.3, 0.35, 0.3, std(0xd8d2c8, 0.8), 0, 0.175, 0, plant); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), std(0x2f6b3a, 0.9)); leaf.position.y = 0.62; leaf.scale.set(1, 1.3, 1); leaf.castShadow = true; plant.add(leaf); plant.visible = false; R.items.push({ m: plant, th: 0.35 });
  }
  // lights
  R.hemi = new THREE.HemisphereLight(0xcfd8ea, 0x2a2420, 0.4); g.add(R.hemi);
  R.moon = new THREE.DirectionalLight(0x6f8cc8, 0.3); R.moon.position.set(4, 5, 6); g.add(R.moon, R.moon.target);
  R.sun = new THREE.DirectionalLight(0xffc68a, 0); R.sun.position.set(-0.6, 3.1, -7.5); R.sun.target.position.set(0.7, 0, 1.2); g.add(R.sun, R.sun.target);
  R.sun.castShadow = true; R.sun.shadow.mapSize.set(1024, 1024); Object.assign(R.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); R.sun.shadow.bias = -0.0008; R.sun.shadow.radius = 4;
  R.key = new THREE.SpotLight(0xffe3c4, 0, 14, 0.75, 0.6, 1.2); R.key.position.set(1.5, 4.2, 2.5); R.key.target.position.set(-0.6, 0, -0.5); g.add(R.key, R.key.target); R.key.castShadow = true; R.key.shadow.mapSize.set(1024, 1024); R.key.shadow.bias = -0.0008;
  return R;
}
const TOD = {
  night: { sky: 0x0b1530, sun: 0, hemi: 0.32, moon: 0.5, key: 5, lamp: 0 },
  dawn: { sky: 0xffa86a, sun: 4.5, hemi: 0.45, moon: 0.1, key: 6, lamp: 0 },
  day: { sky: 0xcfe2ff, sun: 5, hemi: 0.6, moon: 0, key: 9, lamp: 0 },
  evening: { sky: 0x2a1c3a, sun: 0, hemi: 0.35, moon: 0.2, key: 5, lamp: 3.6 },
  dark: { sky: 0x070a14, sun: 0, hemi: 0.22, moon: 0.3, key: 3.5, lamp: 1.6 },
};
const _ca = new THREE.Color(), _cb = new THREE.Color();
function setTod(R, a, b = a, f = 0, curtain = 1) {
  const A = TOD[a], B = TOD[b]; const m = k => lerp(A[k], B[k], f);
  R.sky.material.color.copy(_ca.setHex(A.sky).lerp(_cb.setHex(B.sky), f));
  R.sun.intensity = m('sun') * (0.08 + 0.92 * curtain); R.hemi.intensity = m('hemi'); R.moon.intensity = m('moon'); R.key.intensity = m('key'); R.lamp.intensity = m('lamp');
  R.shade.material.emissive.setHex(0xffc98a).multiplyScalar(clamp(m('lamp') / 2.5));
  // curtain: 0 closed, 1 open
  const w = lerp(0.8, 0.22, curtain); R.curL.scale.x = w / 0.8; R.curR.scale.x = w / 0.8; R.curL.position.x = -1.05 + w / 2; R.curR.position.x = 0.55 - w / 2;
}
function setItems(R, p) { R.items.forEach(it => it.m.visible = p >= it.th); }
const roomA = makeRoom(false), roomB = makeRoom(true);

// ================= STREET (run) =================
const street = new THREE.Group(); scene.add(street); const SX = 60;
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2440'); gr.addColorStop(0.45, '#6b4c6a'); gr.addColorStop(0.75, '#f08a5a'); gr.addColorStop(1, '#ffd29a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyP = new THREE.Mesh(new THREE.PlaneGeometry(120, 30), new THREE.MeshBasicMaterial({ map: skyTex, fog: false })); skyP.position.set(SX, 10, -30); street.add(skyP);
const sun2 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false })); sun2.position.set(SX + 4, 4.0, -29); street.add(sun2);
const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 6), std(0x1f1f22, 0.9)); road.rotation.x = -Math.PI / 2; road.position.set(SX, 0, 2.2); road.receiveShadow = true; street.add(road);
const walk = new THREE.Mesh(new THREE.PlaneGeometry(200, 2.2), std(0x6d6761, 0.85)); walk.rotation.x = -Math.PI / 2; walk.position.set(SX, 0.08, -0.6); walk.receiveShadow = true; street.add(walk);
const scroll = new THREE.Group(); street.add(scroll);
const bM = [0x3a3442, 0x40363a, 0x32303c].map(c => std(c, 0.9)); const winM = new THREE.MeshBasicMaterial({ color: 0xffcf8a });
for (let i = 0; i < 26; i++) { const bw = 2 + rnd(i) * 2, bh = 1.5 + rnd(i + 5) * 3.5; const b = box(bw, bh, 2, bM[i % 3], i * 3.4, bh / 2, -9 - rnd(i + 2) * 3, scroll);
  for (let j = 0; j < 6; j++) if (rnd(i * 7 + j) > 0.55) { const wq = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), winM); wq.position.set(-bw / 2 + 0.4 + rnd(i + j) * (bw - 0.8), -bh / 2 + 1 + rnd(j * 3 + i) * (bh - 1.6), 1.01); b.add(wq); } }
for (let i = 0; i < 12; i++) { const p = box(0.08, 3, 0.08, std(0x111111, 0.4, 0.6), i * 7.5, 1.5, 0.6, scroll); const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); l.position.set(0.2, 1.5, 0); p.add(l); }
const stSun = new THREE.DirectionalLight(0xffb27a, 3.2); stSun.position.set(SX + 10, 4, -12); stSun.target.position.set(SX, 0, 0); street.add(stSun, stSun.target); stSun.castShadow = true; Object.assign(stSun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
street.add(new THREE.HemisphereLight(0xb8a8c8, 0x30261f, 0.8));

// ================= characters =================
const SHADOW_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
function tube(r, len) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), SHADOW_ONLY); c.position.y = -len / 2; c.castShadow = true; g.add(c); return g; }
function ballM(r, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), SHADOW_ONLY); m.castShadow = true; g.add(m); return g; }
function makeChar(red) {
  const root = new THREE.Group(); const pelvis = new THREE.Group(); pelvis.position.y = 0.47; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const M = {}; M.torso = tube(0.075, 0.4); M.torso.rotation.z = Math.PI; spine.add(M.torso);
  const neck = new THREE.Group(); neck.position.y = 0.46; spine.add(neck); neck.add(ballM(0.165, 0, 0.17, 0));
  const legs = {}, arms = {};
  for (const [side, z] of [['L', 0.055], ['R', -0.055]]) {
    const sg = side === 'L' ? 1 : -1;
    const hip = new THREE.Group(); hip.position.set(0, 0, z); pelvis.add(hip); const th = tube(0.07, 0.22); hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -0.22; hip.add(knee); const shn = tube(0.066, 0.22); knee.add(shn);
    const foot = new THREE.Group(); foot.position.y = -0.24; knee.add(foot); legs[side] = { hip, knee, z, foot };
    const sho = new THREE.Group(); sho.position.set(0, 0.38, sg * 0.07); spine.add(sho); sho.add(tube(0.062, 0.19));
    const el = new THREE.Group(); el.position.y = -0.19; sho.add(el); el.add(tube(0.058, 0.17));
    const hand = new THREE.Group(); hand.position.y = -0.19; el.add(hand); arms[side] = { sho, el, hand, s: sg, z0: sg * 0.07 };
  }
  scene.add(root);
  return { red, root, pelvis, spine, neck, legs, arms, bulk: 0, fat: 0, grey: 0, tag: null, tagCol: '#fff', phoneOn: false, book: false, dumb: false, inBed: false, glowA: 1 };
}
function setBulk(ch, b) { ch.bulk = b; for (const s of ['L', 'R']) { const A = ch.arms[s]; A.sho.position.set(0, 0.38 + 0.01 * b, A.z0 * (1 + 2.2 * b)); ch.legs[s].hip.position.z = ch.legs[s].z * (1 + 0.6 * b); } ch.neck.position.y = 0.46 + 0.03 * b; }
function applyPose(ch, p) {
  ch.pelvis.position.y = 0.47 + (p.py || 0); ch.spine.rotation.z = -(p.lean || 0); ch.spine.rotation.x = p.roll || 0;
  ch.neck.rotation.z = -(p.head || 0); ch.neck.rotation.x = p.headSide || 0;
  for (const s of ['L', 'R']) { const lg = p[s] || [0, 0]; ch.legs[s].hip.rotation.set((lg[2] || 0) * (s === 'L' ? -1 : 1), 0, lg[0]); ch.legs[s].knee.rotation.z = lg[1]; }
  for (const s of ['L', 'R']) { const a = p['a' + s] || [0, 0.1, 0.15, 0]; const A = ch.arms[s]; A.sho.rotation.set(-a[1] * A.s, 0, a[0], 'XYZ'); A.el.rotation.set(-(a[3] || 0) * A.s, 0, a[2] || 0, 'XYZ'); }
}
function mixPose(a, b, t) { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[k], vb = b[k];
  if (Array.isArray(va) || Array.isArray(vb)) { const A = va || [], B = vb || []; const n = Math.max(A.length, B.length); r[k] = []; for (let i = 0; i < n; i++) r[k].push(lerp(A[i] || 0, B[i] || 0, t)); } else r[k] = lerp(va || 0, vb || 0, t); } return r; }
const STAND = { lean: 0.03, head: 0, py: 0, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.12, 0.15, 0], aR: [0.05, 0.12, 0.15, 0] };
const breathe = (p, t, k = 1) => ({ ...p, lean: (p.lean || 0) + 0.015 * Math.sin(t * 2.2) * k, head: (p.head || 0) - 0.02 * Math.sin(t * 2.2) * k });
const LIE = { lean: 0, head: 0.05, L: [0, 0, 0.05], R: [0, 0, 0.05], aL: [0.15, 0.1, 0.2, 0], aR: [0.15, 0.1, 0.2, 0] };
const LIE_PHONE = { ...LIE, head: 0.35, aL: [1.15, -0.05, 1.25, 0], aR: [1.15, -0.05, 1.25, 0] };
const LIE_REACH = { ...LIE, head: 0.1, aR: [0.6, 1.35, 0.2, 0] };
const SIT_UP = { lean: 0.1, head: 0.05, L: [1.55, 0, 0.05], R: [1.55, 0, 0.05], aL: [0.35, 0.2, 0.3, 0], aR: [0.35, 0.2, 0.3, 0] };
const SIT = { lean: 0.05, head: 0.1, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [0.6, 0.1, 0.9, 0], aR: [0.6, 0.1, 0.9, 0] };
const SOFA_PHONE = { lean: -0.22, head: 0.42, L: [1.35, -1.25, 0.15], R: [1.35, -1.25, 0.15], aL: [0.25, 0.15, 0.4, 0], aR: [0.55, 0.05, 2.0, 0] };
const SOFA_SLOUCH = { lean: -0.42, head: 0.5, L: [1.1, -0.55, 0.22], R: [1.15, -0.6, 0.22], aL: [0.2, 0.35, 0.4, 0], aR: [0.5, 0.05, 2.0, 0] };
const DESK_T = { lean: 0.15, head: 0.12, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [0.75, 0.12, 0.95, 0], aR: [0.75, 0.12, 0.95, 0] };
const READ = { lean: 0.12, head: 0.38, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [0.55, 0.08, 1.75, 0], aR: [0.55, 0.08, 1.75, 0] };
const OPEN_C = { ...STAND, lean: 0, aL: [0.9, 1.2, 0.2, 0], aR: [0.9, 1.2, 0.2, 0] };
const VICTORY = { lean: -0.06, head: -0.25, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [0.25, 2.55, 0, 0.2], aR: [0.25, 2.55, 0, 0.2] };
const FLEX = { lean: -0.02, head: -0.05, L: [0, 0, 0.15], R: [0, 0, 0.15], aL: [0, 1.5, 0, 1.75], aR: [0, 1.5, 0, 1.75] };
const RACK = { ...STAND, aL: [0, 1.3, 0, 1.95], aR: [0, 1.3, 0, 1.95] };
const SQ_BOT = { ...RACK, lean: 0.42, head: -0.3, py: -0.17, L: [1.3, -1.55, 0.25], R: [1.3, -1.55, 0.25] };
const CURL_DOWN = { ...STAND, aL: [0.12, 0.18, 0, 0], aR: [0.12, 0.18, 0, 0] };
const CURL_UP = { ...STAND, lean: -0.04, aL: [0.15, 0.18, 2.3, 0], aR: [0.15, 0.18, 2.3, 0] };
const PUSH_TOP = { lean: 0, head: -0.25, L: [0, 0, 0.05], R: [0, 0, 0.05], aL: [1.5, 0.25, 0, 0], aR: [1.5, 0.25, 0, 0] };
const PUSH_BOT = { lean: 0, head: -0.35, L: [0, 0, 0.05], R: [0, 0, 0.05], aL: [0.55, 0.55, 1.6, 0], aR: [0.55, 0.55, 1.6, 0] };
const REACH_OUT = { ...STAND, lean: 0.05, aR: [1.35, 0.1, 0.15, 0] };
function gaitPose(ph, run) {
  const a = run ? 0.85 : 0.42, s = Math.sin(ph); const k1 = -(run ? 1.5 : 0.8) * Math.max(0, Math.sin(ph + 1.3)), k2 = -(run ? 1.5 : 0.8) * Math.max(0, Math.sin(ph + Math.PI + 1.3)); const arm = run ? 0.9 : 0.4;
  return { lean: run ? 0.22 : 0.05, head: run ? -0.1 : 0, py: -Math.abs(Math.cos(ph)) * (run ? 0.03 : 0.012), L: [a * s, k1, 0.05], R: [-a * s, k2, 0.05], aL: [-arm * s, 0.12, run ? 1.5 : 0.3, 0], aR: [arm * s, 0.12, run ? 1.5 : 0.3, 0] };
}
const _m = new THREE.Matrix4(), _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _Z = new THREE.Vector3(), tmp = new THREE.Vector3();
function orient(ch, fwd, up = [0, 1, 0]) { _X.set(...fwd).normalize(); _Y.set(...up).normalize(); _Z.crossVectors(_X, _Y).normalize(); _Y.crossVectors(_Z, _X); _m.makeBasis(_X, _Y, _Z); ch.root.quaternion.setFromRotationMatrix(_m); }
function standAt(ch, pos, fwd) { orient(ch, fwd); ch.root.position.set(...pos); }
function pelvisAt(ch, target) { ch.root.position.set(0, 0, 0); ch.root.updateMatrixWorld(true); ch.pelvis.getWorldPosition(tmp); ch.root.position.set(target[0] - tmp.x, target[1] - tmp.y, target[2] - tmp.z); }
const dirTo = (a, b) => [b[0] - a[0], 0, b[2] - a[2]];
const you = makeChar(false), him = makeChar(true);

// ================= timeline helpers =================
function dayAt(t) { if (t < 32) return 1; if (t < 42) return Math.round(1 + 364 * Math.pow(prog(t, 32.3, 41.4), 1.5)); return 365; }
const bulkAt = d => 0.9 * Math.pow(clamp((d - 1) / 364), 0.75);
const fatAt = d => 0.75 * Math.pow(clamp((d - 1) / 364), 0.8);
function clockAt(t) {
  const f = m => { m = Math.floor(m); const h = Math.floor(m / 60) % 24, mm = m % 60; return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
  if (t < 3) return '00:00'; if (t < 10) return f(360 + 9 * (t >= 5) + 9 * (t >= 7) + 9 * (t >= 9));
  if (t < 20) return f(lerp(400, 600, prog(t, 10, 20))); if (t < 32) return f(lerp(720, 1410, prog(t, 20, 32))); return null;
}
const ringTop = t => (t >= 3 && t < 5) || (t >= 6 && t < 7) || (t >= 8 && t < 9);
const ringBot = t => t >= 3 && t < 3.9;

// ================= per-half scene setup =================
const MONT = 32, SEG = 1.25;
const camWide = { cp: [4.3, 3.2, 5.3], look: [-0.55, 0.75, -0.45], fov: 44 };
function camDrift(c, t, a = 0.12) { return { cp: [c.cp[0] + Math.sin(t * 0.21) * a, c.cp[1], c.cp[2] + Math.cos(t * 0.17) * a], look: c.look, fov: c.fov }; }
function resetChar(ch) { ch.phoneOn = false; ch.book = false; ch.dumb = false; ch.inBed = false; ch.tag = null; ch.tagLift = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.position.set(0, 0, 0); }
function lieInBed(ch, pose) { applyPose(ch, pose); orient(ch, [0, 1, 0], [0, 0, -1]); pelvisAt(ch, BED.pel); ch.inBed = true; }
function sitSofa(ch, pose) { applyPose(ch, pose); orient(ch, [1, 0, 0]); pelvisAt(ch, SOFA.pel); }
function sitDesk(ch, pose) { applyPose(ch, pose); orient(ch, [0, 0, -1]); pelvisAt(ch, DESK.pel); }
function pushup(ch, t, rate = 1.6) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); applyPose(ch, mixPose(PUSH_TOP, PUSH_BOT, c)); const a = lerp(0.2, 0.08, c); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]); pelvisAt(ch, [0.25, lerp(0.36, 0.2, c), 0.55]); }
function squat(ch, t) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.5); applyPose(ch, mixPose(RACK, SQ_BOT, c)); standAt(ch, [0.65, 0, 0.55], [1, 0, 0.9]); ch.dumb = true; }
function curl(ch, t) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.2); applyPose(ch, mixPose(CURL_DOWN, CURL_UP, c)); standAt(ch, [0.65, 0, 0.55], [1, 0, 0.9]); ch.dumb = true; }

function topScene(t) { // YOU
  const R = roomA; const ch = you; resetChar(ch); const day = dayAt(t); setItems(R, t < MONT ? 0.06 * prog(t, 20, 32) : clamp((day - 1) / 300));
  ch.fat = fatAt(day); setBulk(ch, 0); ch.tag = 'YOU'; ch.tagCol = '#ffffff';
  R.phone.material.emissive.setHex(ringTop(t) ? 0x6a8cff : 0x000000); R.phoneLight.intensity = ringTop(t) ? 1.5 * (0.6 + 0.4 * Math.sin(t * 30)) : 0;
  R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = camWide, cap = null;
  if (t < 10) {
    setTod(R, 'night', 'dawn', prog(t, 4, 9), 0);
    const reach = Math.max(...[5, 7, 9].map(c => Math.max(0, 1 - Math.abs(t - c + 0.15) / 0.35)));
    lieInBed(ch, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(reach)));
    cam = { cp: lerp3([0.7, 1.75, 0.5], [0.4, 1.55, 0.1], prog(t, 3, 10)), look: [-1.9, 0.62, -1.45], fov: 44 };
    const n = (t >= 5) + (t >= 7) + (t >= 9); if (n > 0) cap = { s: `SNOOZE ×${n}`, a: 1, pop: pulse(t, [5, 7, 9][n - 1], 0.25) };
  } else if (t < 20) {
    setTod(R, 'dawn', 'day', prog(t, 10, 14), 0);
    lieInBed(ch, breathe(LIE_PHONE, t, 0.4)); ch.phoneOn = true;
    cam = { cp: lerp3([0.6, 1.8, 0.4], [0.1, 1.5, -0.3], prog(t, 10, 20)), look: [-1.9, 0.72, -1.4], fov: 42 };
    const m = Math.floor(lerp(12, 167, prog(t, 10.3, 19.6))); cap = { s: `SCREEN TIME  ${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`, a: prog(t, 10.2, 10.6) };
  } else if (t < MONT) {
    const f = prog(t, 20, 32); setTod(R, 'day', 'evening', prog(t, 26, 31), 0);
    sitSofa(ch, breathe(mixPose(SOFA_PHONE, SOFA_SLOUCH, ease(prog(t, 25, 27))), t, 0.6)); ch.phoneOn = true;
    cam = { cp: lerp3([1.3, 2.2, 3.6], [0.6, 1.8, 3.0], f), look: [-2.2, 0.75, 1.1], fov: 44 };
    cap = { s: t < 26 ? '"JUST 5 MORE MINUTES"' : '"I\'LL START MONDAY"', a: prog(t, 20.3, 20.7) * (1 - prog(t, 25.6, 25.8)) + prog(t, 26.1, 26.4) };
  } else if (t < 42) {
    const seg = Math.floor((t - MONT) / SEG), lt = (t - MONT) % SEG; const darkF = clamp((day - 1) / 364);
    setTod(R, seg % 2 ? 'evening' : 'dark', 'dark', darkF, 0);
    const acts = ['sofa', 'bed', 'sofa', 'sleep', 'slouch', 'bed', 'sofa', 'slouch'][seg % 8];
    if (acts === 'sofa') { sitSofa(ch, breathe(SOFA_PHONE, t)); ch.phoneOn = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; }
    else if (acts === 'slouch') { sitSofa(ch, breathe(SOFA_SLOUCH, t)); ch.phoneOn = true; cam = camDrift(camWide, t); }
    else if (acts === 'bed') { lieInBed(ch, LIE_PHONE); ch.phoneOn = true; cam = { cp: [0.5, 1.7, 0.3], look: [-1.9, 0.7, -1.4], fov: 44 }; }
    else { lieInBed(ch, breathe(LIE, t, 0.5)); cam = camDrift(camWide, t); }
    cam = { ...cam, cp: [cam.cp[0] - lt * 0.12, cam.cp[1], cam.cp[2] - lt * 0.12] };
  } else { // 42-52 twist: still on the sofa, night
    setTod(R, 'dark'); sitSofa(ch, breathe(mixPose(SOFA_SLOUCH, { ...SOFA_PHONE, head: 0.15, aR: [0.2, 0.1, 0.3, 0] }, ease(prog(t, 46, 47.5))), t, 0.5)); ch.phoneOn = t < 46.6;
    cam = { cp: lerp3([1.2, 2.2, 3.6], [0.2, 1.6, 2.6], ease(prog(t, 42, 52))), look: [-2.3, 0.8, 1.1], fov: 44 };
  }
  return { R, cam, chars: [ch], cap };
}
function botScene(t) { // HIM
  const R = roomB; R.table.visible = true; const ch = him; resetChar(ch); const day = dayAt(t); setItems(R, t < MONT ? 0 : clamp((day - 1) / 340));
  setBulk(ch, bulkAt(day)); ch.fat = 0; ch.tag = TT ? null : 'HIM'; ch.tagCol = '#ff2a3d';
  R.phone.material.emissive.setHex(ringBot(t) ? 0x6a8cff : 0x000000); R.phoneLight.intensity = ringBot(t) ? 1.5 * (0.6 + 0.4 * Math.sin(t * 30)) : 0;
  R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = camWide, cap = null, inStreet = false;
  if (t < 10) {
    const cur = ease(prog(t, 6.9, 7.5)); setTod(R, 'night', 'dawn', cur, cur);
    if (t < 4.0) { lieInBed(ch, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(1 - Math.abs(t - 3.75) / 0.3))); }
    else if (t < 4.8) { const f = ease(prog(t, 4.0, 4.7)); applyPose(ch, mixPose(LIE, SIT_UP, f)); const a = f * Math.PI / 2; orient(ch, [0, Math.cos(a), Math.sin(a)], [0, Math.sin(a), -Math.cos(a)]); pelvisAt(ch, [BED.pel[0], lerp(BED.pel[1], 0.6, f), lerp(BED.pel[2], -1.6, f)]); }
    else if (t < 5.4) { const f = ease(prog(t, 4.8, 5.3)); applyPose(ch, mixPose(SIT_UP, SIT, f)); orient(ch, [Math.sin(f * Math.PI / 2), 0, Math.cos(f * Math.PI / 2)]); pelvisAt(ch, [lerp(-1.95, -1.42, f), 0.6, -1.6]); }
    else if (t < 5.9) { const f = ease(prog(t, 5.4, 5.85)); applyPose(ch, mixPose(SIT, STAND, f)); orient(ch, [1, 0, 0]); pelvisAt(ch, [lerp(-1.42, -1.1, f), lerp(0.6, 0.47, f), -1.6]); }
    else if (t < 6.9) { const f = prog(t, 5.9, 6.9); const a = [-1.1, 0, -1.6], b = [-0.25, 0, -1.95]; applyPose(ch, gaitPose(t * 9, false)); standAt(ch, lerp3(a, b, f), [lerp(1, 0, ease(f)), 0, lerp(-0.1, -1, ease(f))]); }
    else if (t < 7.6) { applyPose(ch, mixPose(STAND, OPEN_C, Math.sin(prog(t, 6.9, 7.6) * Math.PI))); standAt(ch, [-0.25, 0, -1.95], [0, 0, -1]); }
    else { const f = ease(prog(t, 7.6, 8.4)) * (1 - ease(prog(t, 9.3, 9.9))); applyPose(ch, mixPose(STAND, VICTORY, f)); standAt(ch, [-0.25, 0, -1.95], [0.15 * (1 - f), 0, -1]); }
    cam = { cp: lerp3([0.7, 1.75, 0.5], [1.6, 1.8, 1.4], ease(prog(t, 5.3, 7.2))), look: lerp3([-1.9, 0.62, -1.45], [-0.5, 1.15, -1.7], ease(prog(t, 5.3, 7.2))), fov: 44 };
    cap = t >= 4.2 ? { s: 'UP AT 6:00', a: prog(t, 4.2, 4.6) } : null;
  } else if (t < 20) {
    inStreet = true; applyPose(ch, gaitPose(t * 13, true)); standAt(ch, [SX, 0.08, -0.4], [1, 0, 0]); scroll.position.x = SX - 20 - ((t - 10) * 6.5) % 27;
    cam = { cp: [SX + 0.4 + Math.sin(t * 0.5) * 0.3, 0.9, 3.6], look: [SX + 0.2, 1.35, -0.4], fov: 44 };
    cap = { s: `${(5 * prog(t, 10.2, 19.6)).toFixed(1)} KM`, a: prog(t, 10.2, 10.6) };
  } else if (t < MONT) {
    setTod(R, 'day', 'evening', prog(t, 27, 31), 1);
    if (t < 26) { const ty = Math.sin(t * 18) * 0.12; sitDesk(ch, { ...DESK_T, aL: [0.75, 0.12, 0.95 + ty, 0], aR: [0.75, 0.12, 0.95 - ty, 0] }); R.screen.material.color.setHex(0xcfe2ff); R.screenLight.intensity = 1.2;
      cam = { cp: lerp3([3.4, 2.0, 0.6], [3.0, 1.8, 0.1], prog(t, 20, 26)), look: [1.6, 0.85, -1.7], fov: 44 }; }
    else { sitSofa(ch, breathe(READ, t, 0.5)); ch.book = true; cam = { cp: lerp3([1.3, 2.2, 3.6], [0.6, 1.8, 3.0], prog(t, 26, 32)), look: [-2.2, 0.75, 1.1], fov: 44 }; }
    cap = t < 26 ? { s: 'DEEP WORK', a: prog(t, 20.3, 20.7) * (1 - prog(t, 25.6, 25.8)) } : { s: `READ ${Math.round(20 * prog(t, 26.3, 31.5))} PAGES`, a: prog(t, 26.1, 26.4) };
  } else if (t < 42) {
    const seg = Math.floor((t - MONT) / SEG), lt = (t - MONT) % SEG; setTod(R, 'day', 'dawn', seg % 2, 1);
    const act = ['push', 'desk', 'squat', 'run', 'read', 'curl', 'push', 'flex'][seg % 8];
    if (act === 'push') { pushup(ch, t); cam = { cp: [2.6, 1.3, 2.8], look: [0.5, 0.35, 0.55], fov: 44 }; }
    else if (act === 'squat') { squat(ch, t); cam = { cp: [3.0, 1.5, 3.4], look: [0.6, 0.8, 0.5], fov: 44 }; }
    else if (act === 'curl') { curl(ch, t); cam = { cp: [2.9, 1.6, 3.2], look: [0.6, 0.95, 0.5], fov: 44 }; }
    else if (act === 'desk') { sitDesk(ch, { ...DESK_T, aL: [0.75, 0.12, 0.95 + Math.sin(t * 18) * 0.12, 0], aR: [0.75, 0.12, 0.95 - Math.sin(t * 18) * 0.12, 0] }); R.screen.material.color.setHex(0xcfe2ff); R.screenLight.intensity = 1.2; cam = { cp: [3.3, 1.9, 0.4], look: [1.6, 0.85, -1.7], fov: 44 }; }
    else if (act === 'read') { sitSofa(ch, breathe(READ, t, 0.5)); ch.book = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; }
    else if (act === 'run') { inStreet = true; applyPose(ch, gaitPose(t * 13, true)); standAt(ch, [SX, 0.08, -0.4], [1, 0, 0]); scroll.position.x = SX - 20 - ((t - 10) * 6.5) % 27; cam = { cp: [SX + 0.4, 0.9, 3.4], look: [SX + 0.2, 1.35, -0.4], fov: 44 }; }
    else { applyPose(ch, breathe(FLEX, t)); standAt(ch, [0.6, 0, 0.6], [1, 0, 1]); cam = { cp: [2.9, 1.5, 3.1], look: [0.6, 1.0, 0.6], fov: 44 }; }
    if (!inStreet) cam = { ...cam, cp: [cam.cp[0] - lt * 0.12, cam.cp[1], cam.cp[2] - lt * 0.12] };
    cap = { s: '+1% EVERY DAY', a: 1 };
  } else { // 42-52 twist: standing tall in the morning light
    setTod(R, 'dawn', 'day', prog(t, 42, 48), 1); applyPose(ch, breathe(mixPose(STAND, FLEX, ease(prog(t, 43, 44)) * (1 - ease(prog(t, 46, 47)))), t)); standAt(ch, [0.4, 0, 0.3], [1, 0, 1]);
    cam = { cp: lerp3([3.6, 2.2, 3.8], [2.4, 1.6, 2.6], ease(prog(t, 42, 52))), look: [0.3, 1.0, 0.3], fov: 44 };
  }
  return { R, cam, chars: [ch], cap, inStreet };
}
function fullScene(t) { // 52-65: one room, both of them
  const R = roomB; setTod(R, 'day', 'day', 0, 1); setItems(R, 1); R.table.visible = false;
  R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  resetChar(you); resetChar(him); you.fat = fatAt(365); setBulk(you, 0); setBulk(him, bulkAt(365));
  const up = ease(prog(t, 61.6, 63.2));
  if (up <= 0) { sitSofa(you, breathe(mixPose(SOFA_SLOUCH, { ...SOFA_PHONE, head: 0.05, aR: [0.2, 0.1, 0.3, 0] }, ease(prog(t, 53, 54.5))), t, 0.5)); }
  else { applyPose(you, mixPose({ ...SIT, head: -0.05 }, STAND, up)); orient(you, [1, 0, 0]); pelvisAt(you, [lerp(SOFA.pel[0], -2.3, up), lerp(SOFA.pel[1], 0.47, up), lerp(SOFA.pel[2], 1.15, up)]); }
  const reach = ease(prog(t, 59.6, 60.6)) * (1 - ease(prog(t, 63.2, 63.8)));
  applyPose(him, breathe(mixPose(STAND, REACH_OUT, reach), t)); standAt(him, [-1.38, 0, 1.2], [-1, 0, 0.05]);
  you.tag = 'YOU · TODAY'; you.tagCol = '#ffffff';
  const sw = prog(t, 54.45, 54.6); him.tag = sw < 1 ? (rnd(Math.floor(t * 30)) > 0.5 || t < 54.3 ? 'HIM' : 'YOU') : 'YOU · DAY 365'; him.tagCol = '#ff2a3d'; him.tagLift = 0.22;
  const c = ease(prog(t, 52, 55)), c2 = ease(prog(t, 58, 64));
  const cam = { cp: lerp3(lerp3([-1.4, 2.3, 6.2], [-1.75, 1.6, 4.8], c), [-1.9, 1.4, 4.5], c2), look: lerp3([-1.85, 0.95, 1.0], [-1.9, 0.95, 1.15], c2), fov: lerp(52, 50, c2) };
  return { R, cam, chars: [you, him] };
}

// ================= 2D stickmen =================
let HH = H, OFFY = 0; const _v = new THREE.Vector3(), _f = new THREE.Vector3();
function scrW(x, y, z) { _v.set(x, y, z); const w = _v.clone(); _v.project(camera); return { x: (_v.x + 1) / 2 * W, y: OFFY + (1 - _v.y) / 2 * HH, z: _v.z, w }; }
function scr(obj, x = 0, y = 0, z = 0) { _v.set(x, y, z); obj.localToWorld(_v); return scrW(_v.x, _v.y, _v.z); }
function mixHex(a, b, t) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; }
const DARK = '#0a0c10';
const poly = pts => { octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]); octx.closePath(); };
function drawBlanket(R) {
  const y = 0.66, x0 = -2.57, x1 = -1.33, z0 = -1.12, z1 = -0.42;
  const top = [scrW(x0, y, z0), scrW(x1, y, z0), scrW(x1, y, z1), scrW(x0, y, z1)], front = [scrW(x0, y, z1), scrW(x1, y, z1), scrW(x1, 0.42, z1), scrW(x0, 0.42, z1)], side = [scrW(x1, y, z0), scrW(x1, 0.42, z0), scrW(x1, 0.42, z1), scrW(x1, y, z1)];
  const col = R === roomA ? ['#4a5060', '#3a3f4c', '#333845'] : ['#3d5170', '#30425d', '#2a3a52'];
  octx.save(); octx.lineJoin = 'round';
  [[side, col[2]], [front, col[1]], [top, col[0]]].forEach(([q, c]) => { poly(q.map(p => [p.x, p.y])); octx.fillStyle = c; octx.fill(); octx.strokeStyle = DARK; octx.lineWidth = 4; octx.stroke(); });
  octx.restore();
}
function drawSticks(list, R, t) {
  camera.updateMatrixWorld(); camera.getWorldDirection(_f);
  const L = list.filter(c => c.root.visible).map(c => { c.root.updateMatrixWorld(true); const p = scr(c.pelvis); return { c, d: p.w.clone().sub(camera.position).dot(_f) }; }).sort((a, b) => b.d - a.d);
  for (const { c: ch, d } of L) {
    if (d < 0.2) continue;
    const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d); const b = Math.max(0, ch.bulk), fat = ch.fat;
    const P = { head: scr(ch.neck, 0, 0.17, 0), neck: scr(ch.neck), pel: scr(ch.pelvis, 0, 0.02, 0) };
    for (const s of ['L', 'R']) { const A = ch.arms[s], Lg = ch.legs[s]; P['s' + s] = scr(A.sho); P['e' + s] = scr(A.el); P['h' + s] = scr(A.hand); P['p' + s] = scr(Lg.hip); P['k' + s] = scr(Lg.knee); P['f' + s] = scr(Lg.foot); }
    const far = P.sL.z > P.sR.z ? 'L' : 'R', near = far === 'L' ? 'R' : 'L';
    const ol = Math.max(3, 0.022 * k);
    const base = mixHex('#f6f7fa', '#6e7279', ch.grey), shade = mixHex('#d8dce3', '#5b5f66', ch.grey);
    const limbPoly = (p0, p1, w0, w1, bump, peak, asym = 0) => {
      const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const up = ny < 0 ? 1 : -1; const Lp = [], Rp = []; const n = 16;
      for (let i = 0; i <= n; i++) { const tt = i / n; const g = bump * Math.exp(-Math.pow((tt - peak) / 0.24, 2)); const w = lerp(w0, w1, tt) / 2; const gl = g * (0.5 + 0.5 * asym * up), gr = g * (0.5 - 0.5 * asym * up); const x = p0.x + dx * tt, y = p0.y + dy * tt; Lp.push([x + nx * (w + gl), y + ny * (w + gl)]); Rp.push([x - nx * (w + gr), y - ny * (w + gr)]); }
      const pts = [...Lp]; const a1 = Math.atan2(ny, nx);
      for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; pts.push([p1.x + Math.cos(an) * w1 / 2, p1.y + Math.sin(an) * w1 / 2]); }
      pts.push(...Rp.reverse());
      for (let i = 1; i < 8; i++) { const an = a1 + Math.PI - Math.PI * i / 8; pts.push([p0.x + Math.cos(an) * w0 / 2, p0.y + Math.sin(an) * w0 / 2]); }
      return pts;
    };
    const shapes = []; const add = (pts, col) => shapes.push({ pts, col });
    const circ = (c, r, col) => { const pts = []; for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; pts.push([c.x + Math.cos(an) * r, c.y + Math.sin(an) * r]); } shapes.push({ pts, col }); };
    const legS = (sd, col) => { add(limbPoly(P['p' + sd], P['k' + sd], (0.125 + 0.08 * b + 0.04 * fat) * k, (0.105 + 0.03 * b) * k, 0.06 * b * k, 0.35), col); add(limbPoly(P['k' + sd], P['f' + sd], (0.105 + 0.03 * b) * k, (0.09 + 0.01 * b) * k, 0.055 * b * k, 0.3), col); };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], (0.11 + 0.07 * b + 0.02 * fat) * k, (0.09 + 0.02 * b) * k, 0.13 * b * k, 0.55, 0.8), col); add(limbPoly(P['e' + sd], P['h' + sd], (0.1 + 0.06 * b) * k, (0.08 + 0.015 * b) * k, 0.06 * b * k, 0.2), col); if (b > 0.05) circ(P['s' + sd], (0.058 + 0.05 * b) * k, col); };
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2;
      const hs = Math.max(0.068 * k + 0.07 * b * k, sep + 0.02 * b * k), hw = 0.065 * k + 0.035 * b * k + 0.05 * fat * k;
      const pts = [];
      const curve = sg => { for (let i = 0; i <= 12; i++) { const tt = i / 12; let w = tt < 0.3 ? lerp(hs, hs * (1 + 0.04 * b), tt / 0.3) : lerp(hs * (1 + 0.04 * b), hw, Math.pow((tt - 0.3) / 0.7, 0.85)); w += fat * 0.09 * k * Math.exp(-Math.pow((tt - 0.68) / 0.25, 2)); const x = N.x - ux * len * tt, y = N.y - uy * len * tt; pts.push([x + sg * nx * w, y + sg * ny * w]); } };
      curve(1);
      for (let i = 1; i < 8; i++) { const f = Math.PI * i / 8; pts.push([Pv.x + nx * Math.cos(f) * hw - ux * Math.sin(f) * hw, Pv.y + ny * Math.cos(f) * hw - uy * Math.sin(f) * hw]); }
      const st = pts.length; curve(-1); const tail = pts.splice(st, 13).reverse(); pts.push(...tail);
      for (let i = 1; i < 8; i++) { const f = Math.PI - Math.PI * i / 8; pts.push([N.x + nx * Math.cos(f) * hs + ux * Math.sin(f) * hs * 0.45, N.y + ny * Math.cos(f) * hs + uy * Math.sin(f) * hs * 0.45]); }
      add(pts, col);
      if (b > 0.35 && sep > 0.08 * k) shapes.push({ line: [[N.x - nx * hs * 0.75 - ux * len * 0.28, N.y - ny * hs * 0.75 - uy * len * 0.28], [N.x - ux * len * 0.36, N.y - uy * len * 0.36], [N.x + nx * hs * 0.75 - ux * len * 0.28, N.y + ny * hs * 0.75 - uy * len * 0.28]], w: 0.012 * k });
    };
    legS(far, shade); armS(far, shade); torso(base); legS(near, base); armS(near, base);
    const rHead = 0.165 * k;
    octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
    const glow = ch.red ? 'rgba(255,70,80,0.5)' : 'rgba(255,255,255,0.28)';
    octx.shadowColor = glow; octx.shadowBlur = 0.3 * k; octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2;
    for (const sh of shapes) if (sh.pts) { poly(sh.pts); octx.fill(); octx.stroke(); }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)';
    for (const sh of shapes) {
      if (sh.line) { octx.beginPath(); octx.moveTo(...sh.line[0]); octx.quadraticCurveTo(...sh.line[1], ...sh.line[2]); octx.strokeStyle = 'rgba(10,12,16,0.35)'; octx.lineWidth = sh.w; octx.stroke(); continue; }
      poly(sh.pts); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill();
    }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill();
    if (ch.inBed) drawBlanket(R);
    // held props
    const hm = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 };
    if (ch.phoneOn) { const hp = ch.inBed ? hm : P.hR; octx.save(); octx.translate(hp.x, hp.y - 0.02 * k); octx.fillStyle = DARK; octx.beginPath(); octx.roundRect(-0.04 * k, -0.065 * k, 0.08 * k, 0.13 * k, 0.014 * k); octx.fill(); octx.fillStyle = '#a9ccff'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 0.25 * k; octx.fillRect(-0.028 * k, -0.052 * k, 0.056 * k, 0.104 * k); octx.restore();
      octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createRadialGradient(P.head.x, P.head.y, 0, P.head.x, P.head.y, rHead * 2.2); gr.addColorStop(0, 'rgba(90,140,255,0.35)'); gr.addColorStop(1, 'rgba(90,140,255,0)'); octx.fillStyle = gr; octx.fillRect(P.head.x - rHead * 2.2, P.head.y - rHead * 2.2, rHead * 4.4, rHead * 4.4); octx.restore(); }
    if (ch.book) { octx.save(); octx.translate(hm.x, hm.y - 0.03 * k); octx.rotate(-0.15); octx.fillStyle = DARK; octx.fillRect(-0.13 * k - ol, -0.09 * k - ol, 0.26 * k + 2 * ol, 0.18 * k + 2 * ol); octx.fillStyle = '#c0392b'; octx.fillRect(-0.13 * k, -0.09 * k, 0.13 * k, 0.18 * k); octx.fillStyle = '#e74c3c'; octx.fillRect(0, -0.09 * k, 0.13 * k, 0.18 * k); octx.fillStyle = '#f3ead8'; octx.fillRect(-0.11 * k, -0.075 * k, 0.1 * k, 0.15 * k); octx.fillRect(0.01 * k, -0.075 * k, 0.1 * k, 0.15 * k); octx.restore(); }
    if (ch.dumb) for (const s of ['L', 'R']) { const h = P['h' + s]; octx.save(); octx.translate(h.x, h.y); octx.fillStyle = DARK; octx.fillRect(-0.13 * k, -0.018 * k, 0.26 * k, 0.036 * k); octx.beginPath(); octx.roundRect(-0.16 * k, -0.075 * k, 0.07 * k, 0.15 * k, 0.015 * k); octx.roundRect(0.09 * k, -0.075 * k, 0.07 * k, 0.15 * k, 0.015 * k); octx.fill(); octx.restore(); }
    if (ch.tag && !CLEAN) { const ta = ch.tagA === undefined ? 1 : ch.tagA; if (ta > 0) { octx.save(); octx.globalAlpha = ta; octx.font = `800 ${Math.round(clamp(0.17 * k, 26, 38))}px Inter, sans-serif`; octx.letterSpacing = '5px'; octx.textAlign = 'center'; octx.textBaseline = 'bottom'; octx.shadowColor = ch.tagCol === '#ff2a3d' ? 'rgba(255,42,61,.9)' : 'rgba(0,0,0,.9)'; octx.shadowBlur = 18; octx.fillStyle = ch.tagCol; octx.fillText(ch.tag, P.head.x, P.head.y - rHead - (0.14 + (ch.tagLift || 0)) * k); octx.restore(); } }
    octx.restore();
  }
}
function drawRing(R, t, on) { if (!on) return; const p = scrW(NIGHT_PHONE[0], 0.62, NIGHT_PHONE[2]); octx.save(); octx.strokeStyle = 'rgba(170,200,255,0.9)'; octx.lineWidth = 5; octx.lineCap = 'round'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 14;
  for (let i = 0; i < 3; i++) { const ph = ((t * 2.5) + i / 3) % 1; octx.globalAlpha = 1 - ph; const r = 18 + ph * 60; octx.beginPath(); octx.arc(p.x, p.y, r, -2.4, -0.7); octx.stroke(); octx.beginPath(); octx.arc(p.x, p.y, r, 0.7 - Math.PI, -Math.PI + 2.4 - Math.PI); octx.stroke(); } octx.restore(); }

// ================= 2D overlay =================
const FONT = 'Inter, sans-serif', RED = '#ff2a3d', REDA = a => `rgba(255,42,61,${a})`;
function text(s, x, y, size, weight, color, spacing = 0, alpha = 1, align = 'center', glow) { if (alpha <= 0) return; octx.save(); octx.globalAlpha *= alpha; octx.font = `${weight} ${size}px ${FONT}`; octx.letterSpacing = spacing + 'px'; octx.textAlign = align; octx.textBaseline = 'middle'; octx.shadowColor = glow || 'rgba(0,0,0,.85)'; octx.shadowBlur = glow ? 30 : 16; octx.fillStyle = color; octx.fillText(s, x + (align === 'center' ? spacing / 2 : 0), y); octx.restore(); }
function overlay(c, a, y0 = 0, h = H) { if (a <= 0.002) return; octx.save(); octx.globalAlpha = clamp(a); octx.fillStyle = c; octx.fillRect(0, y0, W, h); octx.restore(); }
function halfTag(label, y, red) { octx.save(); octx.font = `800 30px ${FONT}`; octx.letterSpacing = '8px'; octx.textAlign = 'left'; octx.textBaseline = 'middle'; const w = octx.measureText(label).width + 56; octx.fillStyle = 'rgba(8,8,10,.7)'; octx.strokeStyle = red ? REDA(.9) : 'rgba(255,255,255,.55)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(40, y - 28, w, 56, 28); octx.fill(); octx.stroke();
  octx.fillStyle = red ? RED : '#fff'; octx.beginPath(); octx.arc(66, y, 7, 0, 7); octx.fill(); octx.fillText(label, 84, y + 1); octx.restore(); }
function caption(c, y) { if (!c || c.a <= 0) return; const sc = 1 + 0.25 * (c.pop || 0); octx.save(); octx.translate(W / 2, y); octx.scale(sc, sc); text(c.s, 0, 0, 44, 800, '#fff', 4, c.a); octx.restore(); }
function seam(t, band) {
  const cy = HALF; const bh = 10 + band;
  octx.fillStyle = '#000'; octx.fillRect(0, cy - bh / 2, W, bh);
  octx.save(); octx.strokeStyle = 'rgba(255,255,255,.18)'; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(0, cy - bh / 2); octx.lineTo(W, cy - bh / 2); octx.moveTo(0, cy + bh / 2); octx.lineTo(W, cy + bh / 2); octx.stroke(); octx.restore();
}
function pill(label, red, alpha = 1, scale = 1, y = HALF) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); const w = label.length > 6 ? 360 : 300;
  octx.fillStyle = 'rgba(6,6,8,.92)'; octx.strokeStyle = red ? REDA(.95) : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = REDA(.9); octx.shadowBlur = 30; } octx.beginPath(); octx.roundRect(-w / 2, -52, w, 104, 52); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 64px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? RED : '#fff'; if (red) { octx.shadowColor = REDA(1); octx.shadowBlur = 24; } octx.fillText(label, 2, 4); octx.restore(); }
function cracks(t) {
  const f = prog(t, 48.3, 51.8); if (f <= 0) return; const n = Math.floor(2 + f * 10);
  octx.save(); octx.strokeStyle = '#fff'; octx.shadowColor = 'rgba(255,255,255,.9)'; octx.shadowBlur = 20; octx.lineCap = 'round';
  for (let i = 0; i < n; i++) { let x = W / 2 + (rnd(i) - 0.5) * 120, y = HALF; const dir = rnd(i + 3) > 0.5 ? 1 : -1; const len = 80 + rnd(i + 7) * 420 * f; octx.lineWidth = 2 + 4 * (1 - i / 12); octx.beginPath(); octx.moveTo(x, y);
    let a = (rnd(i + 11) - 0.5) * 2.6 + (dir > 0 ? Math.PI / 2 : -Math.PI / 2); for (let s = 0; s < 6; s++) { a += (rnd(i * 13 + s) - 0.5) * 0.9; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; octx.lineTo(x, y); } octx.stroke(); }
  octx.restore(); }
const noiseCv = document.createElement('canvas'); noiseCv.width = 360; noiseCv.height = 640;
{ const nc = noiseCv.getContext('2d'); const id = nc.createImageData(360, 640); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } nc.putImageData(id, 0, 0); }

// ================= master =================
function renderPass(S, offY, hh, t) {
  roomA.g.visible = S.R === roomA && !S.inStreet; roomB.g.visible = S.R === roomB && !S.inStreet; street.visible = !!S.inStreet;
  you.root.visible = S.chars.includes(you); him.root.visible = S.chars.includes(him);
  scene.background.setHex(S.inStreet ? 0x2a2436 : 0x060607); scene.fog.color.copy(scene.background); scene.fog.density = S.inStreet ? 0.012 : 0.02;
  ensureSize(hh); camera.fov = S.cam.fov; camera.updateProjectionMatrix();
  const shk = 0.04 * pulse(t, 54.5, 0.35); const kk = Math.floor(t * 60);
  camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
  composer.render();
  octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  drawRing(S.R, t, S.R === roomA ? ringTop(t) && !S.inStreet : ringBot(t) && !S.inStreet);
  drawSticks(S.chars, S.R, t);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.3, W / 2, offY + hh / 2, hh * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const split = t >= 2.2 && t < 52, full = t >= 52 && t < 65;
  if (split) {
    const A = topScene(t), B = botScene(t);
    renderPass(A, 0, HALF, t); renderPass(B, HALF, HALF, t);
    const band = t >= 42 ? 230 * ease(prog(t, 42.2, 43)) * (1 - ease(prog(t, 48, 48.6))) : 0;
    const tagA = prog(t, 2.6, 3.2) * (1 - prog(t, 51.6, 52));
    if (!CLEAN) { octx.save(); octx.globalAlpha = tagA; halfTag('YOU', TT ? 190 : 70, false); halfTag('HIM', HALF + 70, true); octx.restore(); }
    if (t >= 3 && !CLEAN) { caption(A.cap, HALF - 90); caption(B.cap, TT ? HALF + 135 : H - 90); }
    let punch = 0; if (t >= MONT && t < 42) punch = Math.exp(-((t - MONT) % SEG) * 12); overlay('#fff', 0.1 * punch);
    seam(t, band);
    const ck = clockAt(t);
    if (CLEAN) {} else if (t < 42) { if (ck) pill(ck, t >= 3 && t < 4.2 || ringTop(t), prog(t, 2.6, 3.0), 1 + 0.08 * pulse(t, 3, 0.4)); else pill(`DAY ${dayAt(t)}`, dayAt(t) >= 365, 1, 1 + 0.06 * punch); }
    else { const pa = 1 - prog(t, 42.2, 42.5); pill('DAY 365', true, pa);
      const s1 = prog(t, 42.9, 43.3) * (1 - prog(t, 47.6, 48)), s2 = prog(t, 44.6, 45) * (1 - prog(t, 47.6, 48)), s3 = prog(t, 46.3, 46.7) * (1 - prog(t, 47.6, 48));
      text('Same apartment.', W / 2, HALF - 70, 58, 800, '#fff', 1, s1); text('Same 24 hours.', W / 2, HALF, 58, 800, '#fff', 1, s2); text('Different choices.', W / 2, HALF + 70, 58, 800, RED, 1, s3, 'center', REDA(.9)); }
    cracks(t);
  }
  if (full) {
    const S = fullScene(t); renderPass(S, 0, H, t);
    const a1 = prog(t, 54.5, 54.7) * (1 - prog(t, 57.2, 57.5)), a2 = prog(t, 57.6, 57.9) * (1 - prog(t, 61.4, 61.8));
    octx.save(); const sc = 1 + 0.12 * pulse(t, 54.5, 0.3); octx.translate(W / 2, 330); octx.scale(sc, sc); text("He's not someone else.", 0, 0, 66, 800, '#fff', 1, a1); octx.restore();
    text("He's who you", W / 2, 300, 72, 800, '#fff', 1, a2); text('could be.', W / 2, 385, 84, 900, RED, 2, a2, 'center', REDA(.95));
    const al = prog(t, 63.8, 64.0); if (al > 0) { overlay(RED, 0.35 * pulse(t, 63.8, 0.4)); pill('06:00', true, al, 1.6 + 0.08 * Math.sin(t * 40), H / 2); }
  }
  // hook
  if (t < 3.2) { const a = 1 - prog(t, 2.3, 2.9); overlay('#000', a);
    text('You both get', W / 2, 860, 64, 700, '#ececec', 1, prog(t, 0.2, 0.6) * a); const sc = lerp(1.3, 1, easeOut(prog(t, 0.8, 1.15)));
    octx.save(); octx.translate(W / 2, 980); octx.scale(sc, sc); text('24 HOURS.', 0, 0, 150, 900, RED, 4, prog(t, 0.8, 0.85) * a, 'center', REDA(1)); octx.restore();
    const s = Math.max(0, 3 - t); text(`00:00:0${Math.floor(s * 3) % 10}`, W / 2, 1120, 34, 600, 'rgba(255,255,255,.5)', 8, prog(t, 1.2, 1.5) * a); }
  // transitions
  overlay('#fff', (t > 51.6 && t < 52 ? prog(t, 51.6, 52) : 0) + 0.9 * pulse(t, 52, 0.3));
  // final card
  if (t >= 65) { overlay('#000', 1); const a1 = easeOut(prog(t, 65.2, 65.7));
    text('Tomorrow,', W / 2, 800 - 20 * (1 - a1), 70, 700, '#f2f2f2', 1, a1); text("don't snooze.", W / 2, 890 - 20 * (1 - a1), 70, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 66.4, 66.5); if (a2 > 0) { const sc = lerp(1.35, 1, easeOut(prog(t, 66.4, 66.75))); octx.save(); octx.translate(W / 2, 1070); octx.scale(sc, sc); octx.globalAlpha = a2; octx.font = `900 160px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = REDA(1); octx.shadowBlur = 50 + 30 * pulse(t, 66.4, 0.6); octx.fillStyle = RED; octx.fillText('WAKE UP.', 2, 0); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 66.4, 0.3)); overlay('#000', prog(t, 69.3, 70)); }
  const tr = (c, w) => Math.max(0, 1 - Math.abs(t - c) / w); overlay('#000', Math.max(tr(65, 0.25), t < 0.1 ? 1 - t / 0.1 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
