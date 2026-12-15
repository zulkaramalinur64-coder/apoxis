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

const lightWoodTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b89470'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b08c68' : '#c09c78'; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(60,40,20,.25)'; g.fillRect(0, i * 64 + 62, w, 2); g.fillRect((i * 173) % w, i * 64, 2, 64); } for (let i = 0; i < 6000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 22, 1); } });
lightWoodTex.wrapS = lightWoodTex.wrapT = THREE.RepeatWrapping; lightWoodTex.repeat.set(3, 3);
const carpetTex = noiseTex('#34323c', 30000, 0.12); carpetTex.repeat.set(4, 4);
const rugTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e8dccb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b5764f'; g.lineWidth = 10; for (let r = 60; r < 260; r += 50) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } g.strokeStyle = '#3f5a4a'; g.lineWidth = 5; for (let r = 85; r < 260; r += 50) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.stroke(); } });
// ================= ROOM (two copies: YOU and HIM) =================
const BED = { pel: [-1.95, 0.7, -1.25] };
const SOFA = { pel: [-2.42, 0.54, 1.15] };
const DESK = { pel: [1.75, 0.57, -1.36] };
const NIGHT_PHONE = [-0.95, 0.6, -2.2];
function makeRoom(clean) {
  const R = { g: new THREE.Group() }; const g = R.g; scene.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 5.2), (clean ? std(0xffffff, 0.6, 0, { map: lightWoodTex }) : std(0xffffff, 1, 0, { map: carpetTex }))); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); floor.receiveShadow = true; g.add(floor);
  const wm = std(0xffffff, 0.95, 0, { map: wallTex, color: clean ? 0xeee8de : 0x3a3550 });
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
  const cm = std(clean ? 0xf3efe6 : 0x1c1b24, 0.95, 0, clean ? { transparent: true, opacity: 0.75 } : {}); R.curL = box(0.8, 1.55, 0.05, cm, -0.65, 1.6, -2.42, g); R.curR = box(0.8, 1.55, 0.05, cm, 0.15, 1.6, -2.42, g);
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
  const so = std(clean ? 0x7d8f74 : 0x3d3a3c, 0.95); box(0.8, 0.42, 1.9, so, -2.55, 0.21, 1.15, g); box(0.22, 0.5, 1.9, so, -2.88, 0.62, 1.15, g); box(0.8, 0.32, 0.2, so, -2.55, 0.5, 0.15, g); box(0.8, 0.32, 0.2, so, -2.55, 0.5, 2.15, g);
  R.table = new THREE.Group(); g.add(R.table); box(0.55, 0.04, 1.0, std(0x2a2522, 0.5), -1.55, 0.38, 1.15, R.table); box(0.5, 0.36, 0.9, std(0x221e1b, 0.7), -1.55, 0.18, 1.15, R.table);
  // floor lamp
  box(0.04, 1.5, 0.04, std(0x111111, 0.4, 0.6), -2.75, 0.75, 2.45, g);
  R.shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0x000000, side: THREE.DoubleSide })); R.shade.position.set(-2.75, 1.55, 2.45); g.add(R.shade);
  R.lamp = new THREE.PointLight(0xffc98a, 0, 6, 1.6); R.lamp.position.set(-2.7, 1.45, 2.4); g.add(R.lamp);
  // shelf
  box(1.3, 0.04, 0.24, std(0x2a2522, 0.6), 1.75, 1.7, -2.38, g);
  // rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), (clean ? std(0xffffff, 1, 0, { map: rugTex }) : std(0x2a2830, 1))); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.004, 0.5); rug.receiveShadow = true; g.add(rug);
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
    const plant = new THREE.Group(); plant.position.set(2.6, 0, -1.2); g.add(plant); box(0.3, 0.35, 0.3, std(0xd8d2c8, 0.8), 0, 0.175, 0, plant); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), std(0x2f6b3a, 0.9)); leaf.position.y = 0.62; leaf.scale.set(1, 1.3, 1); leaf.castShadow = true; plant.add(leaf); plant.visible = false;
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

const camWide = { cp: [4.3, 3.2, 5.3], look: [-0.55, 0.75, -0.45], fov: 44 };
function camDrift(c, t, a = 0.12) { return { cp: [c.cp[0] + Math.sin(t * 0.21) * a, c.cp[1], c.cp[2] + Math.cos(t * 0.17) * a], look: c.look, fov: c.fov }; }
function resetChar(ch) { ch.phoneOn = false; ch.book = false; ch.dumb = false; ch.inBed = false; ch.tag = null; ch.tagLift = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.position.set(0, 0, 0); }
function lieInBed(ch, pose) { applyPose(ch, pose); orient(ch, [0, 1, 0], [0, 0, -1]); pelvisAt(ch, BED.pel); ch.inBed = true; }
function sitSofa(ch, pose) { applyPose(ch, pose); orient(ch, [1, 0, 0]); pelvisAt(ch, SOFA.pel); }
function sitDesk(ch, pose) { applyPose(ch, pose); orient(ch, [0, 0, -1]); pelvisAt(ch, DESK.pel); }
function pushup(ch, t, rate = 1.6) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); applyPose(ch, mixPose(PUSH_TOP, PUSH_BOT, c)); const a = lerp(0.2, 0.08, c); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]); pelvisAt(ch, [0.25, lerp(0.36, 0.2, c), 0.55]); }
function squat(ch, t) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.5); applyPose(ch, mixPose(RACK, SQ_BOT, c)); standAt(ch, [0.65, 0, 0.55], [1, 0, 0.9]); ch.dumb = true; }
function curl(ch, t) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.2); applyPose(ch, mixPose(CURL_DOWN, CURL_UP, c)); standAt(ch, [0.65, 0, 0.55], [1, 0, 0.9]); ch.dumb = true; }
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
