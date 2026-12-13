import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ================= setup =================
const qs = new URLSearchParams(location.search);
const RW = +(qs.get('w') || 1080), RH = +(qs.get('h') || 1920);
const OUT = document.getElementById('out'); const octx = OUT.getContext('2d');
const SC = +(qs.get('s') || 1), CLEAN = qs.get('clean') === '1'; OUT.width = 1080 * SC; OUT.height = 1920 * SC;
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070707);
scene.fog = new THREE.FogExp2(0x070707, 0.035);
const camera = new THREE.PerspectiveCamera(34, RW / RH, 0.1, 200);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(RW, RH, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.5, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());

// ================= helpers =================
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const easeIn = t => { t = clamp(t); return t * t * t; };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, t0, d) => t < t0 ? 0 : Math.exp(-(t - t0) / d);
const flick = (t, t0, d, seed = 1) => t < t0 ? 1 : t > t0 + d ? 0 : (rnd(Math.floor(t * 24) + seed * 17) > 0.45 ? 0.85 : 0.08);
const flickOn = (t, t0, d, seed = 1) => t < t0 ? 0 : t > t0 + d ? 1 : (rnd(Math.floor(t * 24) + seed * 31) > 0.5 ? 0.9 : 0.1);
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c); if (srgb) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; }
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m; }
const std = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

// ================= materials / textures =================
const noiseTex = (base, n = 18000, a = 0.18) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rubberTex = noiseTex('#2a2a2c', 22000, 0.12); rubberTex.repeat.set(10, 10);
const tileLines = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a9a9a'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }); tileLines.wrapS = tileLines.wrapT = THREE.RepeatWrapping; tileLines.repeat.set(16, 16);
const wallTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a3a3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 6, h); g.fillRect(0, h * 0.62, w, 5); });
wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(8, 1.5);
const asphalt = noiseTex('#1d1d1f', 30000, 0.2); asphalt.repeat.set(14, 14);
const concrete = noiseTex('#8d8882', 26000, 0.22); concrete.repeat.set(1, 1);

// ================= INTERIOR =================
const interior = new THREE.Group(); scene.add(interior);
const LZ = [-2.4, -0.8, 0.8, 2.4];
const NAMES = ['HYPE', 'EGO', 'MOTIVATION', 'DISCIPLINE'];
{
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), std(0x9a9a9e, 0.9, 0, { map: rubberTex, aoMap: null }));
  fl.material.map = rubberTex; fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; interior.add(fl);
  const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: tileLines, transparent: true, opacity: 0.06, blending: THREE.MultiplyBlending, depthWrite: false }));
  fl2.rotation.x = -Math.PI / 2; fl2.position.y = 0.002; interior.add(fl2);
  const wm = std(0x777777, 0.95); wm.map = wallTex;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 7), wm); back.rotation.y = -Math.PI / 2; back.position.set(2.3, 3.5, 0); back.receiveShadow = true; interior.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(30, 7), wm.clone()); side.position.set(-8, 3.5, -4.2); side.receiveShadow = true; interior.add(side);
  // dumbbell rack on the back wall
  const rackM = std(0x2b2b2b, 0.6, 0.4), dbM = std(0x161616, 0.5, 0.3), chromeM = std(0xbdbdbd, 0.3, 0.9);
  box(0.4, 0.06, 5.6, rackM, 1.95, 0.55, 0, interior); box(0.4, 0.06, 5.6, rackM, 1.95, 0.95, 0, interior);
  for (const z of [-2.7, 2.7]) box(0.4, 1.0, 0.06, rackM, 1.95, 0.5, z, interior);
  for (let i = 0; i < 11; i++) for (const yy of [0.66, 1.06]) { const z = -2.45 + i * 0.49; const r = 0.06 + (i % 4) * 0.012;
    const g = new THREE.Group(); g.position.set(1.95, yy, z); interior.add(g);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), chromeM); h.rotation.z = Math.PI / 2; g.add(h);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 6), dbM); b.rotation.z = Math.PI / 2; b.position.x = s * 0.15; b.castShadow = true; g.add(b); } }
  // mirror strip + wall sign
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), std(0x55606a, 0.08, 0.9)); mir.rotation.y = -Math.PI / 2; mir.position.set(2.28, 1.9, 0); interior.add(mir);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 160, (g, w, h) => { g.font = '900 110px Inter'; g.letterSpacing = '30px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillText('NO DAYS OFF', w / 2 + 15, h / 2 + 5); }), transparent: true, color: new THREE.Color(0.55, 0.55, 0.55) }));
  sign.visible = false;
}
// hanging lamps (4 stations + 1 centre for the lift scene)
function makeLamp(z, parent) {
  const g = new THREE.Group(); g.position.set(0.05, 0, z); parent.add(g);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 6), std(0x111111)); cord.position.y = 4.0; g.add(cord);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.26, 32, 1, true), std(0x1c1c1c, 0.5, 0.6, { side: THREE.DoubleSide })); shade.position.y = 3.3; g.add(shade);
  const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.7, 3.2) }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), bulbM); bulb.position.y = 3.2; g.add(bulb);
  const sp = new THREE.SpotLight(0xfff1de, 7, 0, 0.62, 0.7, 1.0); sp.position.set(0, 3.15, 0); sp.target.position.set(0, 0, 0); g.add(sp, sp.target);
  sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0005; sp.shadow.camera.near = 0.5; sp.shadow.camera.far = 6;
  const coneTex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.05)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.75, 3.15, 40, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: 0xfff0dc, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  cone.position.y = 1.6; g.add(cone);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); }), color: 0xfff0dc, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.004; g.add(pool);
  return { g, sp, cone, bulbM, pool, set(on) { sp.intensity = 7 * on; cone.material.opacity = 0.07 * on; pool.material.opacity = 0.2 * on; bulbM.color.setRGB(4 * on + 0.05, 3.7 * on + 0.05, 3.2 * on + 0.05); sp.visible = on > 0.01; } };
}
const lamps = LZ.map(z => makeLamp(z, interior));
const inHemi = new THREE.HemisphereLight(0xd8dde6, 0x2a2420, 0.55); interior.add(inHemi);
const inFill = new THREE.DirectionalLight(0xffe9d2, 0.55); inFill.position.set(-6, 3, 5); interior.add(inFill, inFill.target);
const centreLamp = makeLamp(0, interior);
// station props
const props = new THREE.Group(); interior.add(props);
const benchM = std(0x1a1a1a, 0.6), padM = std(0x232323, 0.55);
const bench = new THREE.Group(); bench.position.set(0.55, 0, LZ[0]); props.add(bench);
box(0.42, 0.08, 1.1, padM, 0, 0.42, 0, bench); box(0.06, 0.38, 0.06, benchM, 0, 0.19, -0.42, bench); box(0.06, 0.38, 0.06, benchM, 0, 0.19, 0.42, bench); box(0.36, 0.04, 0.06, benchM, 0, 0.02, -0.42, bench); box(0.36, 0.04, 0.06, benchM, 0, 0.02, 0.42, bench);
// treadmill
const treadmill = new THREE.Group(); treadmill.position.set(0.1, 0, LZ[2]); props.add(treadmill);
box(1.55, 0.14, 0.78, std(0x1b1b1b, 0.5, 0.3), 0, 0.07, 0, treadmill);
const beltTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#121212'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c2c2c'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 6, h); }); beltTex.wrapS = THREE.RepeatWrapping; beltTex.repeat.set(4, 1);
const belt = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.9 })); belt.rotation.x = -Math.PI / 2; belt.position.y = 0.142; belt.receiveShadow = true; treadmill.add(belt);
for (const s of [-1, 1]) { const post = box(0.06, 1.15, 0.06, std(0x2a2a2a, 0.4, 0.6), -0.72, 0.65, s * 0.34, treadmill); post.rotation.z = -0.12; }
box(0.22, 0.2, 0.74, std(0x1a1a1a, 0.4, 0.3), -0.82, 1.22, 0, treadmill);
const tmScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.4, 0.6) })); tmScreen.rotation.y = -Math.PI / 2; tmScreen.rotation.z = 0.0; tmScreen.position.set(-0.94, 1.24, 0); treadmill.add(tmScreen);
for (const s of [-1, 1]) box(0.6, 0.04, 0.04, std(0x2a2a2a, 0.4, 0.6), -0.48, 0.98, s * 0.36, treadmill);

// ================= EXTERIOR =================
const exterior = new THREE.Group(); scene.add(exterior);
const extLights = {};
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std(0x6a6a6a, 0.35, 0.15)); ground.material.map = asphalt; ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; exterior.add(ground);
  const facadeM = std(0x5d5d60, 0.9); facadeM.map = noiseTex('#4a4a4d', 20000, 0.15); facadeM.map.repeat.set(3, 2);
  box(2.0, 5.2, 10, facadeM, 3.5, 2.6, 0, exterior);
  box(0.3, 0.12, 10, std(0x2a2a2a), 2.4, 5.1, 0, exterior);
  // windows
  extLights.windows = [];
  for (const z of [-3.6, -2.2, 2.2, 3.6]) for (const y of [1.4, 3.4]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.05, 0.05) })); m.rotation.y = -Math.PI / 2; m.position.set(2.49, y, z); exterior.add(m); extLights.windows.push(m);
    box(0.06, 1.5, 0.06, std(0x222222), 2.48, y, z, exterior); box(0.06, 0.06, 1.2, std(0x222222), 2.48, y, z, exterior); }
  // steps
  const stM = std(0x9a958e, 0.9); stM.map = concrete;
  box(1.2, 0.18, 2.8, stM, 1.9, 0.09, 0, exterior); box(0.8, 0.18, 2.4, stM, 2.1, 0.27, 0, exterior); box(0.4, 0.18, 2.0, stM, 2.3, 0.45, 0, exterior);
  // door: frame, inner light, two hinged panels
  box(0.12, 2.3, 0.1, std(0x202020), 2.47, 1.69, -1.0, exterior); box(0.12, 2.3, 0.1, std(0x202020), 2.47, 1.69, 1.0, exterior); box(0.12, 0.12, 2.1, std(0x202020), 2.47, 2.8, 0, exterior);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) })); inner.rotation.y = -Math.PI / 2; inner.position.set(2.55, 1.65, 0); exterior.add(inner); extLights.inner = inner;
  extLights.doors = [];
  for (const s of [-1, 1]) { const hinge = new THREE.Group(); hinge.position.set(2.45, 0.54, s * 0.95); exterior.add(hinge);
    const pan = box(0.05, 2.2, 0.93, new THREE.MeshStandardMaterial({ color: 0x1d2226, roughness: 0.15, metalness: 0.6, transparent: true, opacity: 0.92 }), 0, 1.1, -s * 0.47, hinge);
    box(0.05, 0.35, 0.04, std(0xbdbdbd, 0.3, 0.9), -0.05, 1.05, -s * 0.85, hinge); extLights.doors.push({ hinge, s }); }
  const doorLight = new THREE.PointLight(0xfff2e0, 0, 7, 1.2); doorLight.position.set(1.8, 1.6, 0); exterior.add(doorLight); extLights.doorLight = doorLight;
  // neon sign
  const signTex = canvasTex(1024, 300, (g, w, h) => { g.font = '900 230px Inter'; g.letterSpacing = '40px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('GYM', w / 2 + 20, h / 2 + 10); });
  const signM = new THREE.MeshBasicMaterial({ map: signTex, transparent: true, color: new THREE.Color(0.1, 0.1, 0.1) });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.82), signM); signMesh.rotation.y = -Math.PI / 2; signMesh.position.set(2.42, 3.75, 0); exterior.add(signMesh);
  box(0.08, 1.0, 3.1, std(0x151515, 0.6), 2.47, 3.75, 0, exterior);
  extLights.signM = signM; const signLight = new THREE.PointLight(0xffffff, 0, 6, 1.2); signLight.position.set(1.6, 3.7, 0); exterior.add(signLight); extLights.signLight = signLight;
  // street lamp
  box(0.08, 4.2, 0.08, std(0x222222, 0.5, 0.5), 0.3, 2.1, -3.0, exterior); box(0.5, 0.08, 0.08, std(0x222222), 0.1, 4.2, -3.0, exterior);
  const sl = new THREE.SpotLight(0xffe2b8, 9, 0, 0.6, 0.7, 1.0); sl.position.set(-0.1, 4.1, -3.0); sl.target.position.set(-0.2, 0, -2.4); sl.castShadow = true; sl.shadow.mapSize.set(1024, 1024); exterior.add(sl, sl.target); extLights.street = sl;
  const entry = new THREE.SpotLight(0xffe6c4, 7, 0, 0.75, 0.8, 1.0); entry.position.set(0.2, 4.4, 1.6); entry.target.position.set(1.4, 0, 0); entry.castShadow = true; entry.shadow.mapSize.set(1024, 1024); exterior.add(entry, entry.target); extLights.entry = entry;
  const moon = new THREE.DirectionalLight(0x9fb0d0, 0.3); moon.position.set(-6, 8, 5); exterior.add(moon); extLights.moon = moon;
}

// ================= characters =================
const BODY = 0xf2f0eb;
function capsule(r, len, mat) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), mat); m.castShadow = true; m.receiveShadow = true; return m; }
const SHADOW_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const OL = 0.016; const outlineM = new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.BackSide });
function ball(r, mat, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r + OL, 32, 24), outlineM)); return g; }
// rounded tube hanging down from the group origin (stickman limb)
function tube(r, len, mat) { const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 24), mat); c.position.y = -len / 2; c.castShadow = true; c.receiveShadow = true; g.add(c);
  const o = new THREE.Mesh(new THREE.CapsuleGeometry(r + OL, len, 10, 24), outlineM); o.position.y = -len / 2; g.add(o); return g; }
function makeChar(name, red) {
  const mat = std(0xffffff, 0.45, 0, { emissive: 0x2a2a2a });
  const root = new THREE.Group(); const pelvis = new THREE.Group(); pelvis.position.y = 0.47; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const M = {};
  M.torso = tube(0.075, 0.4, mat); M.torso.rotation.z = Math.PI; M.torso.position.y = 0.0; spine.add(M.torso);
  M.girdle = new THREE.Group(); M.girdle.position.y = 0.38; spine.add(M.girdle);
  { const t = tube(0.075, 0.2, mat); t.rotation.x = Math.PI / 2; t.position.z = -0.1; M.girdle.add(t); }
  M.chest = ball(0.1, mat, 0.0, 0.3, 0); spine.add(M.chest);
  const neck = new THREE.Group(); neck.position.y = 0.46; spine.add(neck);
  const head = ball(0.165, mat, 0, 0.17, 0); neck.add(head);
  const legs = {}, arms = {};
  for (const [side, z] of [['L', 0.055], ['R', -0.055]]) {
    const sg = side === 'L' ? 1 : -1;
    const hip = new THREE.Group(); hip.position.set(0, 0.0, z); pelvis.add(hip);
    const th = tube(0.07, 0.22, mat); hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -0.22; hip.add(knee);
    const shn = tube(0.066, 0.22, mat); knee.add(shn);
    const footA = new THREE.Group(); footA.position.y = -0.24; knee.add(footA);
    legs[side] = { hip, knee, z, th, shn, foot: footA };
    const sho = new THREE.Group(); sho.position.set(0, 0.38, sg * 0.07); spine.add(sho);
    const ua = tube(0.062, 0.19, mat); sho.add(ua);
    const el = new THREE.Group(); el.position.y = -0.19; sho.add(el);
    const fa = tube(0.058, 0.17, mat); el.add(fa);
    const anchor = new THREE.Group(); anchor.position.y = -0.19; el.add(anchor);
    arms[side] = { sho, el, hand: anchor, s: sg, z0: sg * 0.07, ua, fa };
  }
  const lc = document.createElement('canvas'); lc.width = 900; lc.height = 110; const ltx = new THREE.CanvasTexture(lc); ltx.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: ltx, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false, fog: false }));
  label.renderOrder = 10; label.center.set(0.5, 0); scene.add(label);
  const ch = { name, red, root, pelvis, spine, neck, legs, arms, mat, M, label, lc, ltx, labelKey: null, bulk: -1 };
  root.traverse(o => { if (o.isMesh) o.material = SHADOW_ONLY; });
  setLabel(ch, name, red ? '#ff2a3d' : '#ffffff'); setBulk(ch, 0); scene.add(root); ch.grey = 0; return ch;
}
function setLabel(ch, txt, color) {
  const key = txt + color; if (ch.labelKey === key) return; ch.labelKey = key;
  const g = ch.lc.getContext('2d'); g.clearRect(0, 0, 900, 110);
  g.font = '800 50px Inter, sans-serif'; g.letterSpacing = '6px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 16; g.fillStyle = color; g.fillText(txt, 453, 58);
  if (color === '#ff2a3d') { g.shadowColor = 'rgba(255,42,61,0.9)'; g.shadowBlur = 24; g.fillText(txt, 453, 58); }
  ch.ltx.needsUpdate = true;
}
function setBulk(ch, b) {
  if (Math.abs(ch.bulk - b) < 0.002) return; ch.bulk = b; const M = ch.M;
  M.torso.scale.set(1 + 0.75 * b, 1, 1 + 1.0 * b);
  M.chest.visible = b > 0.03; M.chest.scale.set(0.75 + 0.25 * b, 0.9 + 0.3 * b, 0.8 + 0.6 * b); M.chest.position.y = 0.29 + 0.02 * b;
  M.girdle.visible = b > 0.03; M.girdle.scale.set(1 + 0.5 * b, 1 + 0.5 * b, 0.4 + 1.6 * b);
  ch.neck.position.y = 0.46 + 0.03 * b;
  for (const s of ['L', 'R']) { const A = ch.arms[s];
    A.sho.position.set(0, 0.38 + 0.01 * b, A.z0 * (1 + 2.2 * b));
    A.ua.scale.set(1 + 0.75 * b, 1, 1 + 0.75 * b); A.fa.scale.set(1 + 0.55 * b, 1, 1 + 0.55 * b);
    const L = ch.legs[s]; L.hip.position.z = L.z * (1 + 0.6 * b); L.th.scale.set(1 + 0.5 * b, 1, 1 + 0.5 * b); L.shn.scale.set(1 + 0.35 * b, 1, 1 + 0.35 * b); }
}
// pose: { lean, head, py, roll, headSide, L/R: [thigh, knee, spread], aL/aR: [fwd, out, elbowFwd, elbowUp] }
function applyPose(ch, p) {
  ch.pelvis.position.y = 0.47 + (p.py || 0); ch.spine.rotation.z = -(p.lean || 0); ch.spine.rotation.x = p.roll || 0;
  ch.neck.rotation.z = -(p.head || 0); ch.neck.rotation.x = p.headSide || 0;
  for (const s of ['L', 'R']) { const lg = p[s] || [0, 0]; ch.legs[s].hip.rotation.set((lg[2] || 0) * (s === 'L' ? -1 : 1), 0, lg[0]); ch.legs[s].knee.rotation.z = lg[1]; }
  for (const s of ['L', 'R']) { const a = p['a' + s] || [0, 0.1, 0.15, 0]; const A = ch.arms[s]; A.sho.rotation.set(-a[1] * A.s, 0, a[0], 'XYZ'); A.el.rotation.set(-(a[3] || 0) * A.s, 0, a[2] || 0, 'XYZ'); }
}
function mixPose(a, b, t) {
  const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[k], vb = b[k];
    if (Array.isArray(va) || Array.isArray(vb)) { const A = va || [], B = vb || []; const n = Math.max(A.length, B.length); r[k] = []; for (let i = 0; i < n; i++) r[k].push(lerp(A[i] || 0, B[i] || 0, t)); }
    else r[k] = lerp(va || 0, vb || 0, t);
  } return r;
}
const STAND = { lean: 0.03, head: 0, py: 0, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.12, 0.15, 0], aR: [0.05, 0.12, 0.15, 0] };
const breathe = (p, t, k = 1) => ({ ...p, lean: (p.lean || 0) + 0.015 * Math.sin(t * 2.2) * k, head: (p.head || 0) - 0.02 * Math.sin(t * 2.2) * k });
const SELFIE = { ...STAND, head: -0.12, headSide: 0.15, aR: [2.3, 0.25, -0.7, 0], aL: [0.0, 0.35, 1.1, 0] };
const RACK = { ...STAND, aL: [0, 1.3, 0, 1.95], aR: [0, 1.3, 0, 1.95] };
const PRESS_TOP = { ...STAND, head: -0.08, aL: [0, 2.72, 0, 0.25], aR: [0, 2.72, 0, 0.25] };
const SQ_TOP = { ...RACK, aL: [-0.25, 1.3, 0, 2.05], aR: [-0.25, 1.3, 0, 2.05] };
const SQ_BOT = { ...SQ_TOP, lean: 0.42, head: -0.3, py: -0.17, L: [1.3, -1.55, 0.25], R: [1.3, -1.55, 0.25] };
const CURL_DOWN = { ...STAND, aL: [0.12, 0.18, 0, 0], aR: [0.12, 0.18, 0, 0] };
const CURL_UP = { ...STAND, lean: -0.04, aL: [0.15, 0.18, 2.3, 0], aR: [0.15, 0.18, 2.3, 0] };
const DL_BOT = { lean: 0.75, head: -0.55, py: -0.17, L: [1.2, -1.45, 0.25], R: [1.2, -1.45, 0.25], aL: [0.75, 0.12, 0, 0], aR: [0.75, 0.12, 0, 0] };
const DL_TOP = { ...STAND, aL: [0.12, 0.15, 0, 0], aR: [0.12, 0.15, 0, 0] };
const KNEEL = { lean: 0.95, head: 0.25, py: -0.2, L: [0.1, -1.5], R: [-0.05, -1.55], aL: [1.6, 0.25, 0.2, 0], aR: [1.3, 0.35, 0.3, 0] };
const SIT_BENCH = { lean: 0.25, head: 0.35, py: -0.04, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [1.0, 0.1, 1.3, 0], aR: [1.0, 0.1, 1.3, 0] };
const SIT_STEP = { lean: 0.15, head: 0.2, py: -0.1, L: [1.45, -1.4, 0.15], R: [1.45, -1.4, 0.15], aL: [0.9, 0.15, -0.5, 0], aR: [0.9, 0.15, -0.5, 0] };
const SIT_SAD = { lean: 0.6, head: 0.55, py: -0.1, L: [1.5, -1.65, 0.15], R: [1.5, -1.65, 0.15], aL: [1.25, 0.35, 1.45, 0], aR: [1.25, 0.35, 1.45, 0] };
const SIT_LOW = { lean: 0.35, head: 0.4, py: -0.3, L: [1.95, -2.2, 0.2], R: [1.95, -2.2, 0.2], aL: [1.0, 0.1, 1.3, 0], aR: [1.0, 0.1, 1.3, 0] };
const SLEEP_LOW = { lean: -0.15, head: -0.05, headSide: 0.6, py: -0.3, L: [1.7, -1.6, 0.25], R: [1.55, -1.5, 0.25], aL: [0.4, 0.3, 0.6, 0], aR: [0.6, 0.1, 1.5, 0] };
const FLEX = { lean: -0.02, head: -0.05, L: [0, 0, 0.15], R: [0, 0, 0.15], aL: [0, 1.5, 0, 1.75], aR: [0, 1.5, 0, 1.75] };
const VICTORY = { lean: -0.05, head: -0.25, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [0.3, 2.55, 0, 0.2], aR: [0.3, 2.55, 0, 0.2] };
function gaitPose(ph, run) {
  const a = run ? 0.85 : 0.42, s = Math.sin(ph); const k1 = -(run ? 1.5 : 0.8) * Math.max(0, Math.sin(ph + 1.3)), k2 = -(run ? 1.5 : 0.8) * Math.max(0, Math.sin(ph + Math.PI + 1.3));
  const arm = run ? 0.9 : 0.4;
  return { lean: run ? 0.22 : 0.05, head: run ? -0.1 : 0, py: -Math.abs(Math.cos(ph)) * (run ? 0.03 : 0.012), L: [a * s, k1, 0.05], R: [-a * s, k2, 0.05], aL: [-arm * s, 0.12, run ? 1.5 : 0.3, 0], aR: [arm * s, 0.12, run ? 1.5 : 0.3, 0] };
}
const chars = NAMES.map((n, i) => makeChar(n, i === 3));
// props attached to characters
function phone() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.15, 0.08), std(0x111111, 0.3)));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.13), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.6, 2.0) })); scr.rotation.y = Math.PI / 2; scr.position.x = 0.0105; g.add(scr); return g; }
const hypePhone = phone(); chars[0].arms.R.hand.add(hypePhone); hypePhone.rotation.set(0, Math.PI, 0);
const flash = new THREE.PointLight(0xffffff, 0, 2.5, 1.5); chars[0].arms.R.hand.add(flash);
const motPhone = phone(); chars[2].arms.R.hand.add(motPhone); motPhone.visible = false; motPhone.rotation.set(0, Math.PI, -0.5);
function makeBarbell() {
  const g = new THREE.Group(); const steel = std(0xcfcfcf, 0.3, 0.85); const plateM = std(0x161616, 0.55, 0.1); const rimM = std(0xe8e2d8, 0.5);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.5, 12), steel); bar.rotation.x = Math.PI / 2; bar.castShadow = true; g.add(bar);
  const plates = [];
  for (let i = 0; i < 6; i++) for (const sg of [-1, 1]) { const r = 0.21 - i * 0.012; const pg = new THREE.Group(); pg.position.z = sg * (0.4 + i * 0.05); g.add(pg);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.042, 36), plateM); pl.rotation.x = Math.PI / 2; pl.castShadow = true; pg.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.006, 0.006, 6, 44), rimM); rim.position.z = sg * 0.022; pg.add(rim); plates.push({ pg, i }); }
  for (const sg of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 16), steel); c.rotation.x = Math.PI / 2; c.position.z = sg * 0.36; g.add(c); }
  g.userData.setN = n => plates.forEach(p => p.pg.visible = p.i < n);
  scene.add(g); return g;
}
const egoBar = makeBarbell(), discBar = makeBarbell();
// fx
const RAIN_N = 1800; const rainGeo = new THREE.BufferGeometry(); const rainPos = new Float32Array(RAIN_N * 6); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xc2ccd8, transparent: true, opacity: 0, fog: false })); rain.frustumCulled = false; scene.add(rain);
const SPK = 70; const spGeo = new THREE.BufferGeometry(); const spPos = new Float32Array(SPK * 3), spCol = new Float32Array(SPK * 3);
for (let i = 0; i < SPK; i++) { const r = i % 3 ? [3, 0.3, 0.4] : [3, 3, 3]; spCol.set(r, i * 3); }
spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); sparks.frustumCulled = false; scene.add(sparks);
const zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 128, g => { g.fillStyle = '#fff'; g.font = '800 64px Inter'; g.fillText('z', 40, 110); g.font = '800 48px Inter'; g.fillText('z', 100, 74); g.font = '800 36px Inter'; g.fillText('z', 150, 42); }), transparent: true, depthTest: false, sizeAttenuation: false, opacity: 0 }));
zzz.scale.set(0.07, 0.035, 1); zzz.renderOrder = 9; scene.add(zzz);
const redLight = new THREE.PointLight(0xff2a3d, 0.1, 1.6, 2); scene.add(redLight);

// ================= timeline =================
function dayAt(t) {
  if (t < 10) return 1; if (t < 12) return 2; if (t < 14) return 3; if (t < 16) return 4;
  if (t < 22.5) return Math.floor(lerp(5, 17, prog(t, 16, 22.5))); if (t < 24) return 17;
  if (t < 33) return Math.floor(lerp(18, 43, prog(t, 24, 33))); if (t < 34) return 43;
  if (t < 42) return Math.floor(lerp(44, 186.99, easeIn(prog(t, 34, 42)) * 0.6 + prog(t, 34, 42) * 0.4));
  if (t < 52) return 187; if (t < 56) return Math.floor(lerp(187, 364.99, easeIn(prog(t, 52, 55.6)) * 0.5 + prog(t, 52, 55.6) * 0.5));
  return 365;
}
const bulkAt = d => 0.9 * Math.pow(clamp((d - 1) / 364), 0.75);
const QUIT = [14, 22.5, 33], QDAY = [4, 17, 43];
const FACE = Math.PI; // facing -x, toward camera side
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function place(ch, x, y, z, hd) { ch.root.position.set(x, y, z); ch.root.rotation.y = hd; }
function handsMid(ch, out) { ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(tmp); ch.arms.R.hand.getWorldPosition(tmp2); return out.copy(tmp).add(tmp2).multiplyScalar(0.5); }
function barOnHands(bar, ch, backOff = 0, minY = 0.21) { handsMid(ch, bar.position); const hd = ch.root.rotation.y; bar.position.x += backOff * Math.cos(hd); bar.position.z += -backOff * Math.sin(hd); bar.position.y = Math.max(minY, bar.position.y); bar.rotation.set(0, ch.root.rotation.y, 0); }

// ================= 2D overlay =================
const FONT = 'Inter, sans-serif', RED = '#ff2a3d', REDA = a => `rgba(255,42,61,${a})`;
function text(s, x, y, size, weight, color, spacing = 0, alpha = 1, align = 'center') { octx.save(); octx.globalAlpha *= alpha; octx.font = `${weight} ${size}px ${FONT}`; octx.letterSpacing = spacing + 'px'; octx.textAlign = align; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(0,0,0,.85)'; octx.shadowBlur = 16; octx.fillStyle = color; octx.fillText(s, x + (align === 'center' ? spacing / 2 : 0), y); octx.restore(); }
function header(t, day) {
  const vis = 1 - prog(t, 66.8, 67.2); if (vis <= 0) return; octx.save(); octx.globalAlpha = vis;
  text('SAME GYM. SAME DAY 1.', W / 2, 236, 40, 600, '#ececec', 7);
  let l2 = null, a2 = 0;
  if (t >= 44.6 && t < 51.3) { l2 = 'HE WANTED TO SKIP.'; a2 = prog(t, 44.6, 45.2) * (1 - prog(t, 51, 51.3)); }
  if (t >= 63.4) { l2 = 'ONE SHOWED UP EVERY DAY.'; a2 = prog(t, 63.4, 63.9); }
  if (l2) text(l2, W / 2, 290, 40, 700, '#fff', 7, a2);
  const red = day >= 365, bx = W / 2 - 180, by = 335;
  octx.fillStyle = 'rgba(10,10,10,.6)'; octx.strokeStyle = red ? REDA(.95) : 'rgba(255,255,255,.5)'; octx.lineWidth = 3; if (red) { octx.shadowColor = REDA(.9); octx.shadowBlur = 24; }
  octx.beginPath(); octx.roundRect(bx, by, 360, 150, 14); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('DAY', W / 2, by + 30, 24, 700, 'rgba(255,255,255,.65)', 8);
  octx.save(); if (red) { octx.shadowColor = REDA(1); octx.shadowBlur = 30; } octx.font = `800 92px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? RED : '#fff'; octx.fillText(String(day), W / 2, by + 95); octx.restore();
  octx.restore();
}
function board(t) {
  const rows = [['HYPE', 'DAY 4'], ['EGO', 'DAY 17'], ['MOTIVATION', 'DAY 43'], ['DISCIPLINE', 'DAY 365']];
  const pa = easeOut(prog(t, 63.1, 63.6)); if (pa <= 0) return; const x0 = 170, w = 740, y0 = 1290 + 30 * (1 - pa), rh = 76;
  octx.save(); octx.globalAlpha = pa; octx.fillStyle = 'rgba(8,8,8,.75)'; octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x0, y0, w, 70 + rh * 4, 18); octx.fill(); octx.stroke();
  octx.font = `700 24px ${FONT}`; octx.letterSpacing = '8px'; octx.fillStyle = 'rgba(255,255,255,.55)'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText('WHO SHOWED UP', x0 + w / 2 + 4, y0 + 38);
  rows.forEach((r, i) => { const ra = prog(t, 63.4 + i * 0.3, 63.7 + i * 0.3); if (ra <= 0) return; const y = y0 + 70 + rh * i + rh / 2; const red = i === 3;
    octx.globalAlpha = pa * ra; octx.strokeStyle = 'rgba(255,255,255,.12)'; octx.beginPath(); octx.moveTo(x0 + 30, y - rh / 2); octx.lineTo(x0 + w - 30, y - rh / 2); octx.stroke();
    octx.font = `800 38px ${FONT}`; octx.letterSpacing = '4px'; octx.fillStyle = red ? RED : '#cfcfcf'; if (red) { octx.shadowColor = REDA(1); octx.shadowBlur = 22; }
    octx.textAlign = 'left'; octx.fillText(r[0], x0 + 40, y); octx.textAlign = 'right'; octx.fillText(r[1], x0 + w - 40, y); octx.shadowBlur = 0;
    octx.font = `600 26px ${FONT}`; octx.letterSpacing = '3px'; octx.fillStyle = red ? REDA(.9) : 'rgba(255,255,255,.4)'; octx.textAlign = 'center'; octx.fillText(red ? 'EVERY DAY' : 'QUIT', x0 + w / 2 + 50, y); });
  octx.restore();
}
function finalCard(t) {
  overlay('#000', 1); const a1 = easeOut(prog(t, 67.15, 67.6));
  text("Results don't care", W / 2, 820 - 20 * (1 - a1), 66, 700, '#f2f2f2', 1, a1); text('how you feel.', W / 2, 905 - 20 * (1 - a1), 66, 700, '#f2f2f2', 1, a1);
  const a2 = prog(t, 67.9, 68.0); if (a2 > 0) { const sc = lerp(1.35, 1, easeOut(prog(t, 67.9, 68.25))); octx.save(); octx.translate(W / 2, 1080); octx.scale(sc, sc); octx.globalAlpha = a2; octx.font = `900 170px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = REDA(1); octx.shadowBlur = 50 + 30 * pulse(t, 67.9, 0.6); octx.fillStyle = RED; octx.fillText('SHOW UP.', 2, 0); octx.restore(); }
}
function overlay(c, a) { if (a <= 0.002) return; octx.save(); octx.globalAlpha = clamp(a); octx.fillStyle = c; octx.fillRect(0, 0, W, H); octx.restore(); }
const noiseCv = document.createElement('canvas'); noiseCv.width = 360; noiseCv.height = 640;
{ const nc = noiseCv.getContext('2d'); const id = nc.createImageData(360, 640); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } nc.putImageData(id, 0, 0); }

// ================= scenes =================
const LBL_UP = [0.62, 0.5, 0.38, 0.34];
function setScene(which) { interior.visible = which === 'in'; exterior.visible = which === 'out'; }
function sceneDay1(t) {
  setScene('out'); extLights.signM.color.setScalar(0.08 + 2.6 * flickOn(t, 0.15, 0.6)); extLights.signLight.intensity = 2.5 * flickOn(t, 0.15, 0.6);
  extLights.windows.forEach(m => m.material.color.setRGB(0.2, 0.19, 0.17)); extLights.inner.material.color.setRGB(0.15, 0.14, 0.13); extLights.entry.intensity = 11; extLights.entry.color.setHex(0xffe2bd); extLights.doors.forEach(d => d.hinge.rotation.y = 0); extLights.doorLight.intensity = 0;
  const xs = [1.0, 0.9, 0.8, 0.75], zs = [-1.35, -0.45, 0.45, 1.35];
  chars.forEach((ch, i) => { const wk = prog(t, 0, 2.9); const z = zs[i] - 5.5 * (1 - easeOut(wk)) - i * 0.15 * (1 - wk);
    const turn = ease(prog(t, 2.6, 3.2)); place(ch, xs[i], 0, z, lerp(-Math.PI / 2, FACE, turn));
    const g = gaitPose(t * 7.5 + i, false); applyPose(ch, mixPose(g, breathe(STAND, t + i), ease(prog(t, 2.5, 3.0)))); setBulk(ch, i === 1 ? 0.15 : 0); });
  egoBar.visible = discBar.visible = false; hypePhone.visible = true; motPhone.visible = false;
  const C = window.CAMX || { cp: [-8.4, 1.35, 3.2], look: [1.5, 2.05, -0.1], fov: 42 }; setFov(C.fov); return { cp: [C.cp[0] + 0.5 * t / 4, C.cp[1], C.cp[2]], look: C.look };
}
const MAINCAM = { cp: [-4.9, 2.5, 9.0], look: [0.3, 1.0, 0.35], fov: 38 };
function setFov(f) { if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } }
function sceneMain(t) {
  setFov(42); inHemi.intensity = 0.55; inFill.intensity = 0.55;
  setScene('in'); props.visible = true; const day = dayAt(t);
  lamps[0].set(flick(t, 14.1, 0.7, 1)); lamps[1].set(flick(t, 23.3, 0.8, 2)); lamps[2].set(flick(t, 33.2, 0.7, 3)); lamps[3].set(1); centreLamp.set(0);
  const mont = t >= 34;
  // HYPE
  { const ch = chars[0]; setBulk(ch, 0); hypePhone.visible = true;
    if (t < 14) { place(ch, 0, Math.abs(Math.sin(t * 5)) * 0.05, LZ[0], FACE); applyPose(ch, breathe(SELFIE, t, 2)); const fl = (t * 1.25) % 1; flash.intensity = fl < 0.1 ? 0.5 : 0; }
    else { const a = ease(prog(t, 14, 14.7)); place(ch, lerp(0, 0.5, a), 0, LZ[0], FACE); applyPose(ch, mixPose(SELFIE, SIT_BENCH, a)); flash.intensity = 0; } }
  // EGO
  { const ch = chars[1]; setBulk(ch, 0.2); const n = Math.min(5, 1 + Math.floor((Math.min(day, 17) - 1) / 3.4)); egoBar.visible = true; egoBar.userData.setN(n);
    if (t < 22.5) { const ph = ((t - 4) % 1.5) / 1.5; const u = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI); const shake = n >= 4 ? Math.sin(t * 60) * 0.008 * (n - 3) : 0;
      place(ch, 0, 0, LZ[1] + shake, FACE); applyPose(ch, mixPose(RACK, PRESS_TOP, u)); barOnHands(egoBar, ch, 0, 0.21); egoBar.position.y += 0.0; }
    else { const a = easeOut(prog(t, 22.5, 23.0)); place(ch, 0, 0, LZ[1], FACE); applyPose(ch, mixPose(PRESS_TOP, KNEEL, a));
      const k = prog(t, 22.5, 22.85); const topY = 1.45; const by = lerp(topY, 0.21, easeIn(k)) + (k >= 1 ? Math.abs(Math.sin((t - 22.85) * 18)) * 0.12 * Math.exp(-(t - 22.85) * 5) : 0);
      egoBar.position.set(-0.45 - 0.25 * easeOut(prog(t, 22.85, 23.6)), by, LZ[1]); egoBar.rotation.set(0, FACE, 0); } }
  // MOTIVATION
  { const ch = chars[2]; setBulk(ch, 0); const sp = t < 24 ? 1 : lerp(1, 0.35, prog(t, 24, 30)); beltTex.offset.x = (t < 30 ? t * sp * 1.6 : 30 * 0.7) % 1;
    if (t < 30) { place(ch, 0.1, 0.14, LZ[2], FACE); applyPose(ch, gaitPose(t * (5.5 + 6 * sp), sp > 0.5)); motPhone.visible = false; }
    else { const a = ease(prog(t, 30, 30.6)); place(ch, lerp(0.1, -0.55, a), lerp(0.14, 0, a), LZ[2], FACE); applyPose(ch, mixPose(mixPose(gaitPose(0, false), SIT_LOW, a), SLEEP_LOW, ease(prog(t, 33, 33.8)))); motPhone.visible = t > 30.4; }
    if (t > 33.6 && !mont) { zzz.material.opacity = prog(t, 33.6, 34) * (1 - prog(t, 34, 34.2)); ch.root.updateMatrixWorld(true); ch.neck.getWorldPosition(tmp); zzz.position.set(tmp.x, tmp.y + 0.45, tmp.z); } else zzz.material.opacity = 0; }
  // DISCIPLINE
  { const ch = chars[3]; const b = bulkAt(day); setBulk(ch, b); const n = Math.min(6, 2 + Math.floor(day / 45)); discBar.visible = true; discBar.userData.setN(n);
    place(ch, 0, 0, LZ[3], FACE);
    if (!mont) { const ph = ((t - 4) % 2.4) / 2.4; const u = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI); applyPose(ch, mixPose(SQ_TOP, SQ_BOT, u)); barOnHands(discBar, ch, -0.06); }
    else { const seg = Math.floor((t - 34) / 1.3333), u = ((t - 34) % 1.3333) / 1.3333, d = Math.sin(Math.PI * u); const ex = ['squat', 'press', 'curl'][seg % 3];
      const A = ex === 'squat' ? SQ_TOP : ex === 'press' ? RACK : CURL_DOWN, B = ex === 'squat' ? SQ_BOT : ex === 'press' ? PRESS_TOP : CURL_UP;
      applyPose(ch, mixPose(A, B, ease(d))); discBar.userData.setN(ex === 'curl' ? Math.max(1, n - 4) : n); barOnHands(discBar, ch, ex === 'squat' ? -0.06 : 0.04); } }
  const labelsOn = [t < 34 || true, true, true, true];
  // camera
  let cp, look;
  if (!mont) { const C = window.CAM || MAINCAM; camera.fov = C.fov; camera.updateProjectionMatrix(); const dr = Math.sin(t * 0.15) * 0.15; cp = [C.cp[0] + dr, C.cp[1], C.cp[2]]; look = C.look; if (t >= 22.4 && t < 24.5) { const z = ease(prog(t, 22.4, 22.8)) * (1 - ease(prog(t, 24, 24.5))); cp = [lerp(cp[0], -2.6, z), lerp(cp[1], 1.45, z), lerp(cp[2], 1.5, z)]; look = [lerp(look[0], 0, z), lerp(look[1], 0.7, z), lerp(look[2], LZ[1], z)]; } }
  else { setFov(34); const seg = Math.floor((t - 34) / 1.3333); const angs = [[-4.6, 0.7, 2.0], [-4.0, 0.5, -2.2], [-4.9, 0.9, 0.5], [-3.6, 0.6, 2.8], [-4.7, 0.4, -1.0], [-4.2, 0.8, 1.6]][seg % 6]; const push = ((t - 34) % 1.3333) * 0.12;
    cp = [angs[0] + push, 0.9 + angs[1], LZ[3] + angs[2]]; look = [0, 0.95, LZ[3]]; }
  return { cp, look, labelsOn };
}
function sceneSkip(t) {
  setScene('out'); const door = ease(prog(t, 50, 50.5));
  const signOn = t < 50 ? 0 : flickOn(t, 50, 0.45, 5); extLights.signM.color.setScalar(0.06 + 2.6 * signOn); extLights.signLight.intensity = 2.5 * signOn;
  extLights.windows.forEach(m => m.material.color.setRGB(0.03 + 0.2 * door, 0.03 + 0.19 * door, 0.03 + 0.17 * door)); extLights.entry.intensity = 9 + 1 * door; extLights.entry.color.setHex(0xffe2bd); setFov(42);
  extLights.inner.material.color.setScalar(t < 50 ? 0.02 : 1.6 * door); extLights.doorLight.intensity = 2.2 * door;
  extLights.doors.forEach(d => d.hinge.rotation.y = d.s * 1.35 * door); extLights.street.intensity = 6;
  chars.forEach((c, i) => { if (i < 3) c.root.visible = false; }); egoBar.visible = discBar.visible = false; hypePhone.visible = false; motPhone.visible = false;
  const ch = chars[3]; setBulk(ch, bulkAt(187));
  if (t < 44.2) { const wk = prog(t, 42, 44.2); place(ch, 1.25, 0, lerp(-5.5, 0, wk), -Math.PI / 2); applyPose(ch, gaitPose(t * 6.5, false)); }
  else if (t < 48.6) { const a = ease(prog(t, 44.2, 44.8)); place(ch, lerp(1.25, 1.62, a), 0, 0, lerp(-Math.PI / 2, FACE, a)); applyPose(ch, mixPose(mixPose(STAND, SIT_STEP, a), SIT_SAD, ease(prog(t, 45, 46.2)))); ch.root.position.y = 0.18 * a; }
  else if (t < 50.1) { const a = ease(prog(t, 48.6, 49.5)); place(ch, lerp(1.62, 1.35, a), 0.18 * (1 - a), 0, FACE); applyPose(ch, mixPose(SIT_SAD, STAND, a)); const tr = ease(prog(t, 49.5, 50.1)); ch.root.rotation.y = lerp(FACE, 0, tr); }
  else { const k = prog(t, 50.3, 51.3); const x = lerp(1.35, 2.7, ease(k)); const y = x < 1.3 ? 0 : x < 1.7 ? 0.18 : x < 2.1 ? 0.36 : 0.54; place(ch, x, y, 0, 0); applyPose(ch, gaitPose(t * 7, false)); }
  const zoom = ease(prog(t, 44.5, 48.5));
  return { cp: [lerp(-8.0, -3.6, zoom), lerp(1.35, 1.2, zoom), lerp(3.0, 1.6, zoom)], look: [lerp(1.5, 1.6, zoom), lerp(1.95, 1.0, zoom), lerp(-0.6, 0, zoom)], rain: 1 - 0.7 * door };
}
function sceneLift(t) {
  setScene('in'); props.visible = false; lamps.forEach(l => l.set(0)); centreLamp.set(1.15); inHemi.intensity = 0.25; inFill.intensity = 0.35; setFov(34);
  chars.forEach((c, i) => { if (i < 3) c.root.visible = false; }); hypePhone.visible = motPhone.visible = false; discBar.visible = false; egoBar.visible = true; egoBar.userData.setN(5);
  const ch = chars[3]; const b = lerp(bulkAt(187), 0.9, prog(t, 52, 55.6)); setBulk(ch, b); place(ch, 0, 0, 0, FACE);
  let p;
  if (t < 52.3) p = breathe(DL_TOP, t); else if (t < 53.1) p = mixPose(DL_TOP, DL_BOT, ease(prog(t, 52.3, 53.0))); else if (t < 53.9) p = mixPose(DL_BOT, DL_TOP, ease(prog(t, 53.1, 53.85)));
  else if (t < 54.4) p = mixPose(DL_TOP, RACK, ease(prog(t, 53.9, 54.35))); else p = mixPose(RACK, PRESS_TOP, easeOut(prog(t, 54.4, 55.0)));
  applyPose(ch, p);
  if (t >= 53.0) barOnHands(egoBar, ch, 0, 0.21); else { egoBar.position.set(-0.32, 0.21, 0); egoBar.rotation.set(0, FACE, 0); }
  // sparks
  if (t > 55) { const k = t - 55; for (let i = 0; i < SPK; i++) { const a = rnd(i) * Math.PI * 2, el = rnd(i + 5) * 1.2 - 0.2, v = 1.5 + rnd(i + 9) * 3; spPos.set([egoBar.position.x + Math.cos(a) * Math.cos(el) * v * k, egoBar.position.y + Math.sin(el) * v * k - 4.9 * k * k, egoBar.position.z + Math.sin(a) * Math.cos(el) * v * k], i * 3); }
    spGeo.attributes.position.needsUpdate = true; sparks.material.opacity = clamp(1 - k * 1.2); } else sparks.material.opacity = 0;
  const z = ease(prog(t, 51.5, 56));
  return { cp: [lerp(-4.3, -3.7, z), lerp(1.4, 1.2, z), lerp(5.0, 4.3, z)], look: [0, lerp(0.85, 1.15, prog(t, 53.5, 55)), 0] };
}
function sceneLineup(t) {
  setScene('in'); props.visible = false; lamps.forEach(l => l.set(1)); centreLamp.set(0); egoBar.visible = discBar.visible = false; hypePhone.visible = motPhone.visible = false; sparks.material.opacity = 0;
  const LZ2 = [-1.7, -0.75, 0.2, 1.35];
  const K = [-1.75, -0.8, 0.15, 1.45], HD = -2.09; const pos = k => [0.25 + 0.86 * k, -0.1 + 0.5 * k];
  chars.forEach((ch, i) => { ch.root.visible = true; if (i < 3) { setBulk(ch, 0); const [x, z] = pos(K[i]); place(ch, x, 0, z, HD); applyPose(ch, breathe(STAND, t + i)); } });
  const ch = chars[3]; setBulk(ch, 1); { const [x, z] = pos(K[3]); place(ch, x, 0, z, HD); } ch.root.scale.setScalar(1.15);
  const fl = ease(prog(t, 58.6, 59.2)) * (1 - ease(prog(t, 61.4, 62))); let p = mixPose(breathe(STAND, t), FLEX, fl); p = mixPose(p, VICTORY, ease(prog(t, 61.6, 62.3)) * 0); applyPose(ch, p);
  const z = ease(prog(t, 56, 63));
  setFov(42); inHemi.intensity = 0.55; inFill.intensity = 0.55;
  if (t < 58.4) return { cp: [lerp(-5.0, -4.4, z), lerp(2.0, 1.85, z), lerp(9.0, 8.4, z)], look: [0.25, 1.05, -0.1] };
  if (t < 63) { const [dx, dz] = pos(K[3]); const c = ease(prog(t, 58.4, 59.2)); return { cp: [lerp(-4.4, dx - 2.6, c), lerp(1.85, 1.35, c), lerp(8.4, dz + 4.4, c)], look: [lerp(0.25, dx, c), lerp(1.05, 1.0, c), lerp(-0.1, dz, c)] }; }
  const z2 = ease(prog(t, 63, 67)); return { cp: [lerp(-4.2, -3.8, z2), lerp(1.8, 2.3, z2), lerp(8.2, 7.8, z2)], look: [0.25, lerp(1.05, 1.5, z2), -0.1] };
}

// ================= 2D stickmen drawn over the 3D render =================
const _v = new THREE.Vector3(), _f = new THREE.Vector3();
function scr(obj, x = 0, y = 0, z = 0) { _v.set(x, y, z); obj.localToWorld(_v); const w = _v.clone(); _v.project(camera); return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H, z: _v.z, w }; }
function mixHex(a, b, t) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; }
function drawSticks() {
  camera.updateMatrixWorld(); camera.getWorldDirection(_f);
  const list = chars.filter(c => c.root.visible).map(c => { c.root.updateMatrixWorld(true); const p = scr(c.pelvis); const d = p.w.clone().sub(camera.position).dot(_f); return { c, d }; }).sort((a, b) => b.d - a.d);
  for (const { c: ch, d } of list) {
    if (d < 0.2) continue;
    const k = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d); const b = Math.max(0, ch.bulk);
    const P = { head: scr(ch.neck, 0, 0.17, 0), neck: scr(ch.neck), pel: scr(ch.pelvis, 0, 0.02, 0) };
    for (const s of ['L', 'R']) { const A = ch.arms[s], L = ch.legs[s]; P['s' + s] = scr(A.sho); P['e' + s] = scr(A.el); P['h' + s] = scr(A.hand); P['p' + s] = scr(L.hip); P['k' + s] = scr(L.knee); P['f' + s] = scr(L.foot); }
    const far = P.sL.z > P.sR.z ? 'L' : 'R', near = far === 'L' ? 'R' : 'L';
    const ol = Math.max(3, 0.022 * k);
    const base = mixHex('#f6f7fa', '#6e7279', ch.grey), shade = mixHex('#d8dce3', '#5b5f66', ch.grey);
    const DARK = '#0a0c10';
    // tapered limb with a muscle bump -> closed polygon with round caps
    const limbPoly = (p0, p1, w0, w1, bump, peak, asym = 0) => {
      const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const up = ny < 0 ? 1 : -1; const L = [], R = []; const n = 16;
      for (let i = 0; i <= n; i++) { const t = i / n; const g = bump * Math.exp(-Math.pow((t - peak) / 0.24, 2)); const w = lerp(w0, w1, t) / 2; const gl = g * (0.5 + 0.5 * asym * up), gr = g * (0.5 - 0.5 * asym * up); const x = p0.x + dx * t, y = p0.y + dy * t; L.push([x + nx * (w + gl), y + ny * (w + gl)]); R.push([x - nx * (w + gr), y - ny * (w + gr)]); }
      const pts = [...L]; const a1 = Math.atan2(ny, nx);
      for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; pts.push([p1.x + Math.cos(an) * w1 / 2, p1.y + Math.sin(an) * w1 / 2]); }
      pts.push(...R.reverse());
      for (let i = 1; i < 8; i++) { const an = a1 + Math.PI - Math.PI * i / 8; pts.push([p0.x + Math.cos(an) * w0 / 2, p0.y + Math.sin(an) * w0 / 2]); }
      return pts;
    };
    const shapes = [];
    const add = (pts, col) => shapes.push({ pts, col });
    const circ = (c, r, col) => { const pts = []; for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; pts.push([c.x + Math.cos(an) * r, c.y + Math.sin(an) * r]); } shapes.push({ pts, col }); };
    const legS = (sd, col) => { add(limbPoly(P['p' + sd], P['k' + sd], (0.125 + 0.08 * b) * k, (0.105 + 0.03 * b) * k, 0.06 * b * k, 0.35), col); add(limbPoly(P['k' + sd], P['f' + sd], (0.105 + 0.03 * b) * k, (0.09 + 0.01 * b) * k, 0.055 * b * k, 0.3), col); };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], (0.11 + 0.07 * b) * k, (0.09 + 0.02 * b) * k, 0.13 * b * k, 0.55, 0.8), col); add(limbPoly(P['e' + sd], P['h' + sd], (0.1 + 0.06 * b) * k, (0.08 + 0.015 * b) * k, 0.06 * b * k, 0.2), col); if (b > 0.05) circ(P['s' + sd], (0.058 + 0.05 * b) * k, col); };
    // torso: V-taper built from the projected shoulder spread (narrow from the side, wide from the front)
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2;
      const hs = Math.max(0.068 * k + 0.07 * b * k, sep + 0.02 * b * k), hw = 0.065 * k + 0.035 * b * k;
      const top = [N.x - ux * 0.0 * k, N.y - uy * 0.0 * k], pts = [];
      const curve = sg => { for (let i = 0; i <= 12; i++) { const t = i / 12; const w = t < 0.3 ? lerp(hs, hs * (1 + 0.04 * b), t / 0.3) : lerp(hs * (1 + 0.04 * b), hw, Math.pow((t - 0.3) / 0.7, 0.85)); const x = top[0] - ux * len * t * 1.0, y = top[1] - uy * len * t; pts.push([x + sg * nx * w, y + sg * ny * w]); } };
      curve(1);
      for (let i = 1; i < 8; i++) { const f = Math.PI * i / 8; pts.push([Pv.x + nx * Math.cos(f) * hw - ux * Math.sin(f) * hw, Pv.y + ny * Math.cos(f) * hw - uy * Math.sin(f) * hw]); }
      const st = pts.length; curve(-1); const tail = pts.splice(st, 13).reverse(); pts.push(...tail);
      for (let i = 1; i < 8; i++) { const f = Math.PI - Math.PI * i / 8; pts.push([N.x + nx * Math.cos(f) * hs + ux * Math.sin(f) * hs * 0.45, N.y + ny * Math.cos(f) * hs + uy * Math.sin(f) * hs * 0.45]); }
      add(pts, col);
      if (b > 0.35 && sep > 0.08 * k) { shapes.push({ line: [[N.x - nx * hs * 0.75 - ux * len * 0.28, N.y - ny * hs * 0.75 - uy * len * 0.28], [N.x - ux * len * 0.36, N.y - uy * len * 0.36], [N.x + nx * hs * 0.75 - ux * len * 0.28, N.y + ny * hs * 0.75 - uy * len * 0.28]], w: 0.012 * k }); }
    };
    legS(far, shade); armS(far, shade); torso(base); legS(near, base); armS(near, base);
    const rHead = 0.165 * k;
    octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
    const glow = ch.red ? 'rgba(255,70,80,0.45)' : 'rgba(255,255,255,0.35)';
    const poly = pts => { octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]); octx.closePath(); };
    if (ch.grey < 0.5) { octx.shadowColor = glow; octx.shadowBlur = 0.3 * k; octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2;
      for (const sh of shapes) if (sh.pts) { poly(sh.pts); octx.fill(); octx.stroke(); }
      octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)'; }
    for (const sh of shapes) {
      if (sh.line) { octx.beginPath(); octx.moveTo(...sh.line[0]); octx.quadraticCurveTo(...sh.line[1], ...sh.line[2]); octx.strokeStyle = 'rgba(10,12,16,0.35)'; octx.lineWidth = sh.w; octx.stroke(); continue; }
      poly(sh.pts); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill();
    }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill();
    // phones
    const ph = (hand, on) => { octx.save(); octx.translate(hand.x, hand.y - 0.02 * k); octx.fillStyle = '#0a0c10'; octx.beginPath(); octx.roundRect(-0.035 * k, -0.06 * k, 0.07 * k, 0.12 * k, 0.012 * k); octx.fill(); if (on) { octx.fillStyle = '#9cc4ff'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 0.15 * k; octx.fillRect(-0.025 * k, -0.05 * k, 0.05 * k, 0.1 * k); } octx.restore(); };
    if (ch === chars[0] && hypePhone.visible) ph(P.hR, true);
    if (ch === chars[2] && motPhone.visible) ph(P.hR, true);
    octx.restore();
  }
}

// ================= master =================
window.renderFrame = function (t) {
  let shot = null;
  if (t < 67) {
    chars.forEach(c => { c.root.visible = true; c.root.scale.setScalar(1); });
    if (t < 4) shot = sceneDay1(t); else if (t < 42) shot = sceneMain(t); else if (t < 51.5) shot = sceneSkip(t); else if (t < 56) shot = sceneLift(t); else shot = sceneLineup(t);
    if (t < 42 || t >= 51.5) { const d = t >= 56 ? 365 : dayAt(t); }
    // labels
    const day = dayAt(t);
    chars.forEach((ch, i) => {
      let txt = NAMES[i], col = i === 3 ? RED : '#ffffff'; const q = QUIT[i];
      if (t >= 4 && t < 42 && q !== undefined && t > q + 0.6) { txt = `${NAMES[i]} · QUIT DAY ${QDAY[i]}`; col = '#bdbdbd'; }
      if (t >= 56) { if (i < 3) col = '#bdbdbd'; }
      setLabel(ch, txt, col);
      const g = (t >= 4 && t < 42 && q !== undefined) ? prog(t, q + 0.4, q + 1.2) : (t >= 56 && i < 3 ? 1 : 0);
      ch.grey = g;
      ch.root.updateMatrixWorld(true); ch.neck.getWorldPosition(tmp); ch.label.position.set(tmp.x, tmp.y + 0.36 + (t >= 34 && t < 42 ? 0.06 : (t >= 4 && t < 42 || t >= 56 ? LBL_UP[i] : (t >= 42 ? 0.05 : 0.05 + (i % 2) * 0.22))), tmp.z);
      const pop = easeOut(prog(t, 0.5 + i * 0.45, 0.85 + i * 0.45)); let vis = ch.root.visible ? 1 : 0; if (t >= 34 && t < 42) vis = 0; if (t >= 58.2 && t < 63.2) vis *= 1 - prog(t, 58.2, 58.6) + prog(t, 62.8, 63.2); if (t >= 56 && i < 3) vis *= prog(t, 56.5 + i * 0.3, 57 + i * 0.3);
      ch.label.material.opacity = CLEAN ? 0 : pop * vis; const sc = (0.6 + 0.4 * pop) * (t >= 34 && t < 42 || (t >= 42 && t < 56) ? 0.3 : 0.24); ch.label.scale.set(sc, sc * 110 / 900, 1);
    });
    // red rim light on discipline
    chars[3].root.updateMatrixWorld(true); chars[3].pelvis.getWorldPosition(tmp); redLight.position.set(tmp.x - 0.4, tmp.y + 0.5, tmp.z + 0.5);
    redLight.intensity = 0;
    // rain
    const ra = shot.rain ? shot.rain * prog(t, 42, 42.5) : 0; rain.visible = ra > 0; rain.material.opacity = 0.22 * ra;
    if (rain.visible) { for (let i = 0; i < RAIN_N; i++) { const bx = -5 + rnd(i) * 8, bz = -5 + rnd(i + 3) * 10, fall = (rnd(i + 7) * 7 + t * 10) % 7, by = 6 - fall; rainPos.set([bx, by, bz, bx - 0.02, by - 0.25, bz], i * 6); } rainGeo.attributes.position.needsUpdate = true; }
    // camera + shake
    const sh = 0.05 * pulse(t, 22.6, 0.3) + 0.04 * pulse(t, 55, 0.3) + 0.03 * pulse(t, 50, 0.3); const k = Math.floor(t * 60);
    camera.position.set(shot.cp[0] + (rnd(k) - 0.5) * sh, shot.cp[1] + (rnd(k + 3) - 0.5) * sh, shot.cp[2]); camera.lookAt(...shot.look);
    scene.fog.density = t >= 42 && t < 51.5 ? 0.05 : 0.035;
    bloom.strength = 0.5 + 0.7 * pulse(t, 50, 0.9) + 0.5 * pulse(t, 55, 0.8);
    composer.render();
  }
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < 67) { octx.drawImage(renderer.domElement, 0, 0, W, H); drawSticks(); }
  if (!CLEAN) { header(t, dayAt(t)); if (t >= 63 && t < 67) board(t); }
  overlay(RED, 0.32 * pulse(t, 22.5, 0.35) + 0.25 * pulse(t, 55, 0.4) + 0.18 * pulse(t, 67.9, 0.3));
  let punch = 0; if (t >= 34 && t < 42) punch = Math.exp(-((t - 34) % 1.3333) * 12);
  overlay('#fff', 0.12 * punch + 0.25 * pulse(t, 50, 0.2) + 0.3 * (pulse(t, 46.2, 0.12) + 0.6 * pulse(t, 46.45, 0.1)) + (t > 51.25 && t < 51.5 ? prog(t, 51.25, 51.5) : 0) + 0.7 * pulse(t, 51.5, 0.25));
  const tr = (c, w) => Math.max(0, 1 - Math.abs(t - c) / w); overlay('#000', Math.max(tr(4, 0.18), tr(42, 0.3), tr(56, 0.2), tr(67, 0.25), t < 0.15 ? 1 - t / 0.15 : 0));
  if (t >= 67) finalCard(t);
  octx.save(); const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
