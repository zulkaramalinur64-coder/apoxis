import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ================= setup =================
const qs = new URLSearchParams(location.search);
const RW = +(qs.get('w') || 1080), RH = +(qs.get('h') || 1920);
const OUT = document.getElementById('out'); const octx = OUT.getContext('2d');
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const BG = new THREE.Color(0x0a0908);
scene.background = BG; scene.fog = new THREE.FogExp2(0x0a0908, 0.03);
const camera = new THREE.PerspectiveCamera(34, RW / RH, 0.1, 1200);
const rt = new THREE.WebGLRenderTarget(RW, RH, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.6, 0.5, 0.9);
composer.addPass(bloom); composer.addPass(new OutputPass());

// ================= helpers =================
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const easeIn = t => { t = clamp(t); return t * t * t; };
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, t0, d) => t < t0 ? 0 : Math.exp(-(t - t0) / d);
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); if (srgb) tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}

// ================= world =================
const RUN = 0.4, RISE = 0.24, N = 365, WID = 3.2, LAND = 4.0;
const LANES = [-1.15, -0.4, 0.38, 1.15];
const NAMES = ['HYPE', 'EGO', 'MOTIVATION', 'DISCIPLINE'];
const stepX = s => (s - 0.5) * RUN;      // standing x on step s (s=0 -> floor)
const topX = (N - 0.5) * RUN + 1.2;

const concrete = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#9a948c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const v = 120 + Math.random() * 80; g.fillStyle = `rgba(${v},${v - 4},${v - 10},${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); const d = Math.random() < .5 ? '60,55,50' : '200,195,185'; gr.addColorStop(0, `rgba(${d},0.12)`); gr.addColorStop(1, `rgba(${d},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(40,36,32,0.5)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2, 0, 7); g.fill(); }
});
concrete.wrapS = concrete.wrapT = THREE.RepeatWrapping;
const stairMat = new THREE.MeshStandardMaterial({ map: concrete, color: 0xb3ada3, roughness: 0.92, metalness: 0 });

// staircase solid
{
  const geos = [];
  for (let k = 1; k <= N; k++) {
    const h = k * RISE; const len = k === N ? RUN + LAND : RUN;
    const g = new THREE.BoxGeometry(len, h, WID); g.translate((k - 1) * RUN + len / 2, h / 2, 0); geos.push(g);
  }
  const m = mergeGeometries(geos); const pos = m.attributes.position, nor = m.attributes.normal; const uv = m.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
    let u, v; if (nx > 0.5) { u = z; v = y; } else if (ny > 0.5) { u = x; v = z; } else { u = x; v = y; }
    uv.setXY(i, u * 0.45, v * 0.45);
  }
  const mesh = new THREE.Mesh(m, stairMat); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
}
// LED strips under each nosing + riser glow
const ledGeo = new THREE.BoxGeometry(0.03, 0.022, WID * 0.985);
const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.15, 1.55), toneMapped: true });
const leds = new THREE.InstancedMesh(ledGeo, ledMat, N); leds.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
const glowTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glowGeo = new THREE.PlaneGeometry(WID * 0.985, RISE * 1.0); glowGeo.rotateY(-Math.PI / 2);
const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(1.0, 0.78, 0.52), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4, fog: true });
const glows = new THREE.InstancedMesh(glowGeo, glowMat, N); glows.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
// light pool on tread under the next nosing (tread lit near its back edge)
const poolTex = canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(w, 0, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const poolGeo = new THREE.PlaneGeometry(RUN, WID * 0.985); poolGeo.rotateX(-Math.PI / 2);
const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, color: new THREE.Color(0.22, 0.17, 0.11), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const pools = new THREE.InstancedMesh(poolGeo, poolMat, N); pools.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
{
  const m = new THREE.Matrix4();
  for (let k = 1; k <= N; k++) {
    m.makeTranslation((k - 1) * RUN + 0.012, k * RISE - 0.016, 0); leds.setMatrixAt(k - 1, m);
    m.makeTranslation((k - 1) * RUN - 0.003, (k - 0.5) * RISE - 0.012, 0); glows.setMatrixAt(k - 1, m);
    m.makeTranslation((k - 1.5) * RUN, (k - 1) * RISE + 0.003, 0); pools.setMatrixAt(k - 1, m);
  }
  scene.add(leds, glows, pools);
}
function setLed(k, v) { leds.instanceColor.setXYZ(k - 1, v, v, v); glows.instanceColor.setXYZ(k - 1, v, v, v); pools.instanceColor.setXYZ(k - 1, v, v, v); }
// step numbers on risers
const numMeshes = [];
{
  const geo = new THREE.PlaneGeometry(0.3, 0.15); geo.rotateY(-Math.PI / 2);
  for (let k = 1; k <= N; k++) {
    const tx = canvasTex(160, 80, (g, w, h) => { g.font = '700 54px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,244,228,0.95)'; g.fillText(String(k), w / 2, h / 2 + 3); });
    const mt = new THREE.MeshBasicMaterial({ map: tx, transparent: true, color: new THREE.Color(1.1, 1.0, 0.9), depthWrite: false });
    const me = new THREE.Mesh(geo, mt); me.position.set((k - 1) * RUN - 0.006, (k - 0.5) * RISE - 0.03, WID / 2 - 0.26); scene.add(me); numMeshes.push(me);
  }
}
// floor
const floorTex = concrete.clone(); floorTex.repeat.set(60, 60); floorTex.needsUpdate = true;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: floorTex, color: 0x4a4642, roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(100, 0, 0); floor.receiveShadow = true; scene.add(floor);
// curtain backdrop
const curtainTex = canvasTex(1024, 64, (g, w, h) => {
  for (let x = 0; x < w; x++) { const v = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 2 * 9) * 0.8 + 0.2 * Math.sin(x / w * Math.PI * 2 * 23); const c = Math.floor(18 + 30 * clamp(v)); g.fillStyle = `rgb(${c},${c - 1},${c - 2})`; g.fillRect(x, 0, 1, h); }
});
curtainTex.wrapS = THREE.RepeatWrapping; curtainTex.repeat.set(14, 1);
const curtain = new THREE.Mesh(new THREE.PlaneGeometry(420, 200), new THREE.MeshStandardMaterial({ map: curtainTex, color: 0x8a8580, roughness: 1 }));
curtain.position.set(90, 100, -5.5); scene.add(curtain);

// ================= lights =================
const hemi = new THREE.HemisphereLight(0xc9d0da, 0x2a2018, 0.3); scene.add(hemi);
const key = new THREE.SpotLight(0xfff0dc, 60, 0, 0.55, 0.85, 1.2);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.camera.near = 1; key.shadow.camera.far = 40;
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0x9fb0c8, 0.35); fill.position.set(-5, 4, 8); scene.add(fill, fill.target);
const redLight = new THREE.PointLight(0xff2a3d, 0.4, 1.6, 1.5); scene.add(redLight);
// top spotlight + visible cone
const topSpot = new THREE.SpotLight(0xfff4e6, 0, 0, 0.32, 0.6, 1.0); topSpot.position.set(topX, N * RISE + 14, 0.4);
topSpot.target.position.set(topX, N * RISE, 0.4); topSpot.castShadow = true; topSpot.shadow.mapSize.set(1024, 1024); scene.add(topSpot, topSpot.target);
const coneTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0.12)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 2.2, 14, 48, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: 0xfff1de, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
cone.position.set(topX, N * RISE + 7, 0.4); scene.add(cone);

// ================= characters =================
const BODY = 0xf2f0eb;
function capsule(r, len, mat) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function makeChar(name, red) {
  const mat = new THREE.MeshStandardMaterial({ color: BODY, roughness: 0.82 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.4 });
  const root = new THREE.Group(); const pelvis = new THREE.Group(); pelvis.position.y = 0.47; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine);
  const torso = capsule(0.15, 0.2, mat); torso.position.y = 0.2; torso.scale.set(1, 1, 1.08); spine.add(torso);
  const neck = new THREE.Group(); neck.position.y = 0.4; spine.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 32, 24), mat); head.position.y = 0.17; head.castShadow = true; head.scale.set(1, 1.04, 1); neck.add(head);
  for (const z of [-0.065, 0.065]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), dark); e.scale.set(0.6, 1.25, 1); e.position.set(0.158, 0.2, z); neck.add(e); }
  const legs = {}, arms = {};
  for (const [side, z] of [['L', 0.085], ['R', -0.085]]) {
    const hip = new THREE.Group(); hip.position.set(0, 0.02, z); pelvis.add(hip);
    const th = capsule(0.068, 0.15, mat); th.position.y = -0.11; hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -0.22; hip.add(knee);
    const sh = capsule(0.062, 0.15, mat); sh.position.y = -0.11; knee.add(sh);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), mat); foot.scale.set(1.45, 0.75, 1); foot.position.set(0.035, -0.225, 0); foot.castShadow = true; knee.add(foot);
    legs[side] = { hip, knee };
    const sho = new THREE.Group(); sho.position.set(0, 0.33, z * 2.25); spine.add(sho);
    const ua = capsule(0.052, 0.12, mat); ua.position.y = -0.09; sho.add(ua);
    const el = new THREE.Group(); el.position.y = -0.19; sho.add(el);
    const fa = capsule(0.048, 0.11, mat); fa.position.y = -0.08; el.add(fa);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), mat); hand.position.y = -0.17; hand.castShadow = true; el.add(hand);
    const handAnchor = new THREE.Group(); handAnchor.position.y = -0.18; el.add(handAnchor);
    arms[side] = { sho, el, hand: handAnchor, s: side === 'L' ? 1 : -1 };
  }
  // label sprite
  const lc = document.createElement('canvas'); lc.width = 640; lc.height = 96; const ltx = new THREE.CanvasTexture(lc); ltx.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: ltx, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false, fog: false }));
  label.renderOrder = 10; label.center.set(0.5, 0); scene.add(label);
  const ch = { name, red, root, pelvis, spine, neck, legs, arms, mat, label, lc, ltx, labelText: null, props: {} };
  setLabel(ch, name, red ? '#ff2a3d' : '#ffffff');
  scene.add(root); return ch;
}
function setLabel(ch, txt, color) {
  const key = txt + color; if (ch.labelText === key) return; ch.labelText = key;
  const g = ch.lc.getContext('2d'); g.clearRect(0, 0, 640, 96);
  g.font = '800 46px Inter, sans-serif'; g.letterSpacing = '6px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 14; g.fillStyle = color; g.fillText(txt, 323, 50);
  if (color === '#ff2a3d') { g.shadowColor = 'rgba(255,42,61,0.9)'; g.shadowBlur = 22; g.fillText(txt, 323, 50); }
  ch.ltx.needsUpdate = true;
}
// Pose: { lean, head, py (pelvis y offset), hY (heading), L/R legs [thigh, knee], aL/aR [fwd, out, elbow, up] }
function applyPose(ch, p) {
  ch.pelvis.position.y = 0.47 + (p.py || 0);
  ch.spine.rotation.z = -(p.lean || 0); ch.spine.rotation.x = p.roll || 0;
  ch.neck.rotation.z = -(p.head || 0); ch.neck.rotation.x = p.headSide || 0;
  for (const s of ['L', 'R']) { const lg = p[s] || [0, 0]; ch.legs[s].hip.rotation.z = lg[0]; ch.legs[s].knee.rotation.z = lg[1]; ch.legs[s].hip.rotation.x = (lg[2] || 0) * (s === 'L' ? -1 : 1); }
  for (const s of ['L', 'R']) {
    const a = p['a' + s] || [0, 0.08, 0, 0]; const A = ch.arms[s];
    A.sho.rotation.set(-a[1] * A.s, 0, a[0], 'XYZ'); A.el.rotation.set(-(a[3] || 0) * A.s, 0, a[2] || 0, 'XYZ');
  }
}
const STAND = { lean: 0.03, head: 0, py: 0, L: [0, 0], R: [0, 0], aL: [0.05, 0.12, 0.15, 0], aR: [0.05, 0.12, 0.15, 0] };
function mixPose(a, b, t) {
  const r = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const va = a[k] ?? (Array.isArray(b[k]) ? b[k].map(() => 0) : 0), vb = b[k] ?? (Array.isArray(a[k]) ? a[k].map(() => 0) : 0);
    if (Array.isArray(va) || Array.isArray(vb)) { const A = Array.isArray(va) ? va : [], B = Array.isArray(vb) ? vb : []; const n = Math.max(A.length, B.length); r[k] = []; for (let i = 0; i < n; i++) r[k].push(lerp(A[i] || 0, B[i] || 0, t)); }
    else r[k] = lerp(va, vb, t);
  }
  return r;
}
function climbPose(s, style, t) {
  const i = Math.floor(s), f = s - i; const w = Math.sin(Math.PI * f); const lead = i % 2 ? 'L' : 'R', trail = lead === 'L' ? 'R' : 'L';
  const p = { lean: 0.14 + 0.06 * w, head: -0.06, py: 0 };
  p[lead] = [1.15 * w, -1.7 * w]; p[trail] = [-0.25 * w, -0.35 * w];
  const sw = 0.55 * w; p['a' + lead] = [-sw, 0.12, 0.3, 0]; p['a' + trail] = [sw, 0.12, 0.6, 0];
  if (style === 'hype') { p['aR'] = [2.35 + 0.05 * Math.sin(t * 8), 0.15, -0.6, 0]; p.head = -0.2; p.lean = 0.02; }
  if (style === 'ego') { p.aL = [-0.15, 1.25, 0, 1.75]; p.aR = [-0.15, 1.25, 0, 1.75]; p.lean = 0.32 + 0.05 * w; p.head = 0.1; p.L[2] = 0.15; p.R[2] = 0.15; }
  if (style === 'mot') { const k = 1.6; p['a' + lead] = [-sw * k, 0.12, 1.4, 0]; p['a' + trail] = [sw * k, 0.12, 1.4, 0]; p.lean = 0.2; }
  return p;
}
function climbRootY(s) { const i = Math.floor(s), f = s - i; return RISE * (i + smooth(prog(f, 0.15, 0.85))) + 0.035 * Math.sin(Math.PI * f); }
const SIT = { lean: 0.15, head: 0.25, py: -0.37, L: [1.5, -1.45], R: [1.45, -1.5], aL: [0.9, 0.15, -0.5, 0], aR: [0.9, 0.15, -0.5, 0] };
const SIT_SAD = { lean: 0.55, head: 0.55, py: -0.37, L: [1.5, -1.6], R: [1.5, -1.6], aL: [1.2, 0.35, 1.4, 0], aR: [1.2, 0.35, 1.4, 0] };
const SIT_PHONE = { lean: 0.3, head: 0.45, py: -0.37, L: [1.5, -1.45], R: [1.45, -1.5], aL: [1.0, 0.1, 1.2, 0], aR: [1.0, 0.1, 1.2, 0] };
const SIT_SELFIE = { lean: -0.05, head: -0.1, headSide: 0.2, py: -0.37, L: [1.5, -1.45], R: [1.45, -1.5], aL: [0.8, 0.2, -0.4, 0], aR: [2.4, 0.15, -0.5, 0] };
const SLEEP = { lean: -0.2, head: -0.1, headSide: 0.55, py: -0.37, L: [1.5, -1.3], R: [1.35, -1.25], aL: [0.4, 0.3, 0.6, 0], aR: [0.6, 0.1, 1.5, 0] };
const KNEEL = { lean: 0.95, head: 0.2, py: -0.2, L: [0.1, -1.5], R: [-0.05, -1.55], aL: [1.6, 0.25, 0.2, 0], aR: [1.3, 0.35, 0.3, 0] };
const FLEX = { lean: -0.02, head: -0.05, py: 0, L: [0, 0, 0.15], R: [0, 0, 0.15], aL: [0, 1.45, 0, 1.75], aR: [0, 1.45, 0, 1.75] };
const VICTORY = { lean: -0.05, head: -0.25, py: 0, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [0.3, 2.5, 0, 0.2], aR: [0.3, 2.5, 0, 0.2] };

const chars = NAMES.map((n, i) => makeChar(n, i === 3));
// props: phones
function phone() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.15, 0.08), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 })); g.add(b);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.13), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.8, 2.2) })); scr.rotation.y = Math.PI / 2; scr.position.x = 0.0105; g.add(scr); g.userData.scr = scr; return g; }
const hypePhone = phone(); chars[0].arms.R.hand.add(hypePhone); hypePhone.rotation.set(0, Math.PI, 0); hypePhone.position.set(0.03, -0.02, 0);
const motPhone = phone(); chars[2].arms.R.hand.add(motPhone); motPhone.visible = false; motPhone.rotation.set(0, Math.PI, -0.5);
// barbell
function makeBarbell(nPlates) {
  const g = new THREE.Group(); const steel = new THREE.MeshStandardMaterial({ color: 0xcfcfcf, metalness: 0.8, roughness: 0.3 });
  const plateM = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 12), steel); bar.rotation.x = Math.PI / 2; bar.castShadow = true; g.add(bar);
  for (const sgn of [-1, 1]) for (let i = 0; i < nPlates; i++) {
    const r = 0.21 - i * 0.012; const pl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.045, 32), plateM); pl.rotation.x = Math.PI / 2; pl.position.z = sgn * (0.36 + i * 0.05); pl.castShadow = true; g.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.004, 0.006, 6, 40), new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: 0.5 })); rim.position.z = sgn * (0.36 + i * 0.05 + 0.024 * sgn * -1 + sgn * 0.024); g.add(rim);
  }
  return g;
}
const egoBar = makeBarbell(5); chars[1].spine.add(egoBar); egoBar.position.set(-0.08, 0.43, 0);
// rain
const RAIN_N = 1600; const rainGeo = new THREE.BufferGeometry(); const rainPos = new Float32Array(RAIN_N * 6); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xbfc8d4, transparent: true, opacity: 0.0, fog: false })); rain.frustumCulled = false; scene.add(rain);
// sleeping "z z z" sprite
const zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 128, (g) => { g.font = '800 64px Inter'; g.fillStyle = '#fff'; g.fillText('z', 40, 100); g.font = '800 48px Inter'; g.fillText('z', 100, 70); g.font = '800 36px Inter'; g.fillText('z', 150, 40); }), transparent: true, depthTest: false, sizeAttenuation: false, opacity: 0 }));
zzz.scale.set(0.07, 0.035, 1); zzz.renderOrder = 9; scene.add(zzz);
// reveal labels at the quit steps
function bigLabel(txt, color) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(900, 120, (g) => { g.font = '800 60px Inter'; g.letterSpacing = '6px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color === '#ff2a3d' ? 'rgba(255,42,61,.9)' : 'rgba(0,0,0,.9)'; g.shadowBlur = 20; g.fillStyle = color; g.fillText(txt, 453, 62); }), transparent: true, depthTest: false, sizeAttenuation: false, opacity: 0, fog: false }));
  sp.scale.set(0.42, 0.056, 1); sp.renderOrder = 12; scene.add(sp); return sp; }

// ================= timeline =================
// Discipline progress (step index, 0 = floor)
const KF = [[0, 0], [4.2, 0], [14, 4], [22.5, 17], [33, 43], [34, 44]];
function lin(kf, t) { for (let i = 0; i < kf.length - 1; i++) { const [t0, v0] = kf[i], [t1, v1] = kf[i + 1]; if (t <= t1) return lerp(v0, v1, prog(t, t0, t1)); } return kf[kf.length - 1][1]; }
const MONT1 = [52, 76, 100, 124, 148, 172];           // 34 - 42
const MONT2 = [[51.3, 205], [52.25, 240], [53.2, 280], [54.15, 318], [55.1, 352]]; // until 56
function discS(t) {
  if (t < 34) return lin(KF, t);
  if (t < 42) { const k = Math.floor((t - 34) / 1.3333), u = ((t - 34) % 1.3333) / 1.3333; return MONT1[k] + 2.6 * u; }
  if (t < 44.2) return lerp(184.6, 187, prog(t, 42, 44.2));
  if (t < 50.3) return 187;
  if (t < 51.3) return lerp(187, 188.8, prog(t, 50.3, 51.3));
  if (t < 56) { let seg = MONT2[0]; for (const m of MONT2) if (t >= m[0]) seg = m; const nxt = MONT2.indexOf(seg) + 1 < MONT2.length ? MONT2[MONT2.indexOf(seg) + 1][0] : 56; return seg[1] + 3.6 * prog(t, seg[0], nxt); }
  if (t < 57.6) return lerp(362, 365, prog(t, 56, 57.6));
  return 365;
}
function dayAt(t) { if (t < 4.2) return 1; return Math.max(1, Math.min(365, Math.floor(discS(t) + 0.0001) || 1)); }
const QUIT = [14, 22.5, 33];
const QUIT_STEP = [4, 17, 43];

// ================= 2D overlay =================
const FONT = 'Inter, sans-serif'; const RED = '#ff2a3d'; const REDA = a => `rgba(255,42,61,${a})`;
function text(s, x, y, size, weight, color, spacing = 0, alpha = 1) {
  octx.save(); octx.globalAlpha *= alpha; octx.font = `${weight} ${size}px ${FONT}`; octx.letterSpacing = spacing + 'px'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.shadowColor = 'rgba(0,0,0,.8)'; octx.shadowBlur = 16; octx.fillStyle = color; octx.fillText(s, x + spacing / 2, y); octx.restore();
}
function header(t, day) {
  const vis = 1 - prog(t, 66.8, 67.2); if (vis <= 0) return; octx.save(); octx.globalAlpha = vis;
  text('SAME STAIRS. SAME DAY 1.', W / 2, 236, 40, 600, '#ececec', 7);
  let l2 = null, a2 = 0;
  if (t >= 44.6 && t < 50.8) { l2 = 'HE WANTED TO SKIP.'; a2 = prog(t, 44.6, 45.2) * (1 - prog(t, 50.4, 50.8)); }
  if (t >= 63.4) { l2 = 'ONE SHOWED UP EVERY DAY.'; a2 = prog(t, 63.4, 63.9); }
  if (l2) text(l2, W / 2, 290, 40, 700, '#fff', 7, a2);
  const red = day >= 365, bx = W / 2 - 180, by = 335;
  octx.fillStyle = 'rgba(10,10,10,.55)'; octx.strokeStyle = red ? REDA(.95) : 'rgba(255,255,255,.5)'; octx.lineWidth = 3;
  if (red) { octx.shadowColor = REDA(.9); octx.shadowBlur = 24; }
  octx.beginPath(); octx.roundRect(bx, by, 360, 150, 14); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('DAY', W / 2, by + 30, 24, 700, 'rgba(255,255,255,.65)', 8);
  octx.save(); if (red) { octx.shadowColor = REDA(1); octx.shadowBlur = 30; } octx.font = `800 92px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? RED : '#fff'; octx.fillText(String(day), W / 2, by + 95); octx.restore();
  octx.restore();
}
const noiseCv = document.createElement('canvas'); noiseCv.width = 360; noiseCv.height = 640;
{ const nc = noiseCv.getContext('2d'); const id = nc.createImageData(360, 640); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } nc.putImageData(id, 0, 0); }
function overlay(c, a) { if (a <= 0.002) return; octx.save(); octx.globalAlpha = clamp(a); octx.fillStyle = c; octx.fillRect(0, 0, W, H); octx.restore(); }
function finalCard(t) {
  overlay('#000', 1);
  const a1 = easeOut(prog(t, 67.15, 67.6));
  text("Results don't care", W / 2, 820 - 20 * (1 - a1), 66, 700, '#f2f2f2', 1, a1);
  text('how you feel.', W / 2, 905 - 20 * (1 - a1), 66, 700, '#f2f2f2', 1, a1);
  const a2 = prog(t, 67.9, 68.0); if (a2 > 0) { const sc = lerp(1.35, 1, easeOut(prog(t, 67.9, 68.25)));
    octx.save(); octx.translate(W / 2, 1080); octx.scale(sc, sc); octx.globalAlpha = a2; octx.font = `900 170px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
    octx.shadowColor = REDA(1); octx.shadowBlur = 50 + 30 * pulse(t, 67.9, 0.6); octx.fillStyle = RED; octx.fillText('SHOW UP.', 2, 0); octx.restore(); }
}

// ================= per-frame update =================
const labelsReveal = [bigLabel('HYPE · QUIT DAY 4', '#d8d8d8'), bigLabel('EGO · QUIT DAY 17', '#d8d8d8'), bigLabel('MOTIVATION · QUIT DAY 43', '#d8d8d8'), bigLabel('DISCIPLINE · DAY 365', '#ff2a3d')];
const tmpV = new THREE.Vector3();
function placeChar(ch, x, y, z, heading) { ch.root.position.set(x, y, z); ch.root.rotation.y = heading; }
const FACE_CAM = -2.0;

function update(t) {
  const sD = discS(t); const day = dayAt(t);
  // ---------- LEDs ----------
  for (let k = 1; k <= N; k++) {
    let v = 1;
    if (t >= 42 && t < 50) { // blackout ahead
      const off = k >= 186 ? (t < 43.2 ? (rnd(k + Math.floor(t * 20)) > prog(t, 42.2, 43.2) ? 1 : 0.05) : 0.03) : lerp(1, 0.25, prog(t, 42.3, 43.5));
      v = off;
    }
    if (t >= 50 && t < 57) { const wave = (t - 50) * 45 - (k - 186); v = k < 186 ? 1 : clamp(wave / 6); if (k >= 186 && wave > 0 && wave < 6) v = 1.6; }
    setLed(k, v);
  }
  leds.instanceColor.needsUpdate = glows.instanceColor.needsUpdate = pools.instanceColor.needsUpdate = true;
  // numbers visibility
  const far = false; for (const m of numMeshes) m.visible = !far && Math.abs(m.position.x - stepX(sD)) < 7;

  // ---------- characters ----------
  // HYPE
  {
    const ch = chars[0]; const z = LANES[0];
    if (t < 4.2) { placeChar(ch, -0.6, 0, z, 0); applyPose(ch, mixPose(STAND, { ...STAND, aR: [2.35, 0.15, -0.6, 0], head: -0.2 }, 1)); ch.root.position.y = Math.abs(Math.sin(t * 6)) * 0.05; }
    else if (t < QUIT[0]) { const s = lin(KF, t); placeChar(ch, stepX(s), climbRootY(s) + Math.abs(Math.sin(t * 7)) * 0.04, z, 0); applyPose(ch, climbPose(s, 'hype', t)); }
    else { const k = 4; const a = ease(prog(t, 14, 14.6)); placeChar(ch, lerp(stepX(k), (k - 1) * RUN + 0.12, a), k * RISE, z, lerp(0, Math.PI - 0.5, a)); applyPose(ch, mixPose(climbPose(4, 'hype', t), SIT_SELFIE, a)); }
  }
  // EGO
  {
    const ch = chars[1]; const z = LANES[1];
    if (t < 4.2) { placeChar(ch, -0.6, 0, z, 0); applyPose(ch, { ...climbPose(0, 'ego', t), lean: 0.05, L: [0, 0, 0.15], R: [0, 0, 0.15] }); }
    else if (t < QUIT[1]) { const s = lin(KF, t); const shake = s > 12 ? Math.sin(t * 70) * 0.012 * (s - 12) / 5 : 0; placeChar(ch, stepX(s) + shake, climbRootY(s), z, 0); const p = climbPose(s, 'ego', t); p.lean += (s / 17) * 0.15; applyPose(ch, p); }
    else { const a = easeOut(prog(t, 22.5, 23.0)); placeChar(ch, stepX(17), 17 * RISE, z, 0); applyPose(ch, mixPose(climbPose(17, 'ego', t), KNEEL, a)); }
    // barbell: on shoulders until 22.5, then falls and rolls down the stairs
    if (t >= 22.5) {
      if (egoBar.parent !== scene) { scene.add(egoBar); }
      const u = t - 22.5; let sb, yb, rot;
      if (u < 0.35) { const k = easeIn(u / 0.35); sb = 17 - 0.6 * k; yb = lerp(17 * RISE + 1.05, 17 * RISE + 0.21, k); rot = 0; }
      else { const roll = Math.min(9, (u - 0.35) * 5.2 * Math.exp(-(u - 0.35) * 0.12)); sb = 16.4 - roll; const fl = Math.floor(sb + 0.5); const fr = (sb + 0.5) - fl; yb = fl * RISE + 0.21 + Math.max(0, Math.sin(Math.PI * fr)) * 0.12 * Math.exp(-(u - 0.35) * 0.4); rot = roll * 2.2; if (u > 2.2) { sb = 16.4 - Math.min(9, (2.2 - 0.35) * 5.2 * Math.exp(-(2.2 - 0.35) * 0.12)); } }
      egoBar.position.set(stepX(sb), yb, z); egoBar.rotation.set(0, 0, rot);
    }
  }
  // MOTIVATION
  {
    const ch = chars[2]; const z = LANES[2];
    if (t < 4.2) { placeChar(ch, -0.6, 0, z, 0); applyPose(ch, { ...STAND, aL: [0.4 * Math.sin(t * 9), 0.12, 1.4, 0], aR: [-0.4 * Math.sin(t * 9), 0.12, 1.4, 0] }); ch.root.position.y = Math.abs(Math.sin(t * 9)) * 0.035; }
    else if (t < 30.5) { const s = lin(KF, Math.min(t, 30.5)); placeChar(ch, stepX(s), climbRootY(s), z, 0); applyPose(ch, climbPose(s, t > 24 ? 'disc' : 'mot', t)); }
    else if (t < QUIT[2]) { // slows and sits down at step 40 with phone
      const s0 = lin(KF, 30.5); const a = ease(prog(t, 30.5, 31.2)); const k = Math.round(s0);
      placeChar(ch, lerp(stepX(s0), (k - 1) * RUN + 0.12, a), k * RISE, z, lerp(0, Math.PI - 0.4, a)); applyPose(ch, mixPose(climbPose(s0, 'disc', t), SIT_PHONE, a)); motPhone.visible = t > 31;
    } else { const k = Math.round(lin(KF, 30.5)); placeChar(ch, (k - 1) * RUN + 0.12, k * RISE, z, Math.PI - 0.4); applyPose(ch, mixPose(SIT_PHONE, SLEEP, ease(prog(t, 33, 33.8)))); motPhone.visible = true;
      zzz.material.opacity = prog(t, 33.6, 34) * (t < 60 ? 1 : 0); ch.root.updateMatrixWorld(); ch.neck.getWorldPosition(tmpV); zzz.position.set(tmpV.x + 0.1, tmpV.y + 0.35, tmpV.z); }
  }
  // DISCIPLINE
  {
    const ch = chars[3]; const z = LANES[3];
    if (t < 4.2) { placeChar(ch, -0.6, 0, z, 0); applyPose(ch, { ...STAND, lean: 0.05 }); }
    else if (t < 44.2 || (t >= 50.3 && t < 57.6)) { placeChar(ch, stepX(sD), climbRootY(sD), z, 0); applyPose(ch, climbPose(sD, 'disc', t)); }
    else if (t < 50.3) { // sit on step 187, facing down the stairs
      const k = 187; const a = ease(prog(t, 44.2, 44.9)); const st = ease(prog(t, 48.6, 49.6)); const turn = ease(prog(t, 49.4, 50.2));
      const sitX = (k - 1) * RUN + 0.12;
      placeChar(ch, lerp(lerp(stepX(k), sitX, a), stepX(k), st), k * RISE, z, lerp(lerp(0, Math.PI - 0.35, a), 0, turn));
      let p = mixPose(climbPose(187, 'disc', t), SIT, a); p = mixPose(p, SIT_SAD, ease(prog(t, 45, 46.2))); p = mixPose(p, STAND, st); applyPose(ch, p);
    } else { // top
      const a = ease(prog(t, 57.6, 58.4)); placeChar(ch, lerp(stepX(365), topX, a), N * RISE, 0.4 * a + z * (1 - a), lerp(0, FACE_CAM, ease(prog(t, 58.0, 58.8))));
      let p = mixPose(climbPose(365, 'disc', t), STAND, a); p = mixPose(p, FLEX, ease(prog(t, 58.8, 59.4)) * (1 - ease(prog(t, 61.2, 61.8)))); p = mixPose(p, VICTORY, ease(prog(t, 61.4, 62.2))); applyPose(ch, p);
    }
    ch.root.updateMatrixWorld(); ch.pelvis.getWorldPosition(tmpV);
    redLight.position.set(tmpV.x - 0.3, tmpV.y + 0.4, tmpV.z + 0.6); redLight.intensity = (t >= 42 && t < 50 ? 0.25 : 0.45) + 1.5 * pulse(t, 50, 0.8) + 1 * pulse(t, 57.6, 1);
  }
  // quit greying + labels
  chars.forEach((ch, i) => {
    const q = QUIT[i]; const g = q !== undefined ? prog(t, q + 0.4, q + 1.2) : 0;
    ch.mat.color.setHex(BODY).lerp(new THREE.Color(0x8a8682), g);
    if (q !== undefined && t > q + 0.6) setLabel(ch, `${NAMES[i]} · QUIT DAY ${QUIT_STEP[i]}`, '#bdbdbd');
    ch.root.updateMatrixWorld(); ch.neck.getWorldPosition(tmpV);
    ch.label.position.set(tmpV.x, tmpV.y + 0.42, tmpV.z);
    const pop = easeOut(prog(t, 0.5 + i * 0.45, 0.85 + i * 0.45));
    const vis = 1;
    ch.label.material.opacity = pop * vis * (i < 3 && t > 44 ? 0 : 1);
    const sc = (0.6 + 0.4 * pop) * 0.30; ch.label.scale.set(sc, sc * 96 / 640, 1);
  });
  hypePhone.userData.scr.material.color.setRGB(1.6, 1.8, 2.2).multiplyScalar(t > 15 && t < 60 ? 1 : 1);

  // ---------- lights / atmosphere ----------
  const tgt = new THREE.Vector3(stepX(sD), climbRootY(sD) + 0.5, 0);
  if (t >= 57.6) tgt.set(topX, N * RISE + 0.6, 0.4);
  const dark = t >= 42 && t < 50 ? ease(prog(t, 42.3, 43.5)) : 0;
  key.position.set(tgt.x - 2.5, tgt.y + 6.5, 4.5); key.target.position.copy(tgt);
  key.intensity = lerp(9, 3.2, dark) * (t > 50 && t < 50.4 ? 1.6 : 1) * (t >= 58 ? 0.45 : 1);
  key.color.setHex(dark > 0.5 ? 0xb9c8ff : 0xfff0dc);
  hemi.intensity = lerp(0.3, 0.14, dark) + (t > 60 ? 0.25 * prog(t, 60, 62) : 0);
  fill.position.set(tgt.x - 5, tgt.y + 4, 8); fill.target.position.copy(tgt);
  const sp = t < 56.6 ? 0 : (t < 57.1 ? (rnd(Math.floor(t * 30)) > 0.5 ? 1 : 0.1) : 1);
  topSpot.intensity = 26 * sp; cone.material.opacity = 0.16 * sp;
  // rain
  const rainA = t >= 42 && t < 50.6 ? prog(t, 42, 42.6) * (1 - prog(t, 50.1, 50.6)) : 0; rain.material.opacity = rainA * 0.5; rain.visible = rainA > 0;
  if (rain.visible) { for (let i = 0; i < RAIN_N; i++) { const bx = tgt.x - 4 + rnd(i) * 8, bz = -3 + rnd(i + 3) * 8; const fall = (rnd(i + 7) * 9 + t * 11) % 9; const by = tgt.y + 5 - fall; rainPos.set([bx, by, bz, bx - 0.03, by - 0.28, bz], i * 6); } rainGeo.attributes.position.needsUpdate = true; }
  // fog / bloom
  scene.fog.density = t < 60 ? 0.03 + 0.03 * dark : lerp(0.03, 0.022, ease(prog(t, 60, 63)));
  bloom.strength = 0.6 + 0.8 * pulse(t, 50, 0.9) + 0.5 * pulse(t, 57.1, 1.2);

  // ---------- reveal labels ----------
  const ra = prog(t, 61.5, 62.3);
  labelsReveal.forEach((sp, i) => { sp.material.opacity = 0; });
  labelsReveal[0].position.set(stepX(4), 4 * RISE + 1.6, LANES[0]);
  labelsReveal[1].position.set(stepX(17), 17 * RISE + 1.6, LANES[1]);
  labelsReveal[2].position.set(stepX(40), 40 * RISE + 1.6, LANES[2]);
  labelsReveal[3].position.set(topX, N * RISE + 1.9, 0.4);

  // ---------- camera ----------
  const shake = 0.06 * pulse(t, 22.6, 0.3) + 0.04 * pulse(t, 50, 0.3) + 0.035 * pulse(t, 57.1, 0.3);
  let cp, look;
  if (t < 4.2) { const a = ease(prog(t, 0, 4.2)); cp = new THREE.Vector3(lerp(-7.6, -6.2, a), lerp(2.4, 2.9, a), lerp(4.6, 3.9, a)); look = new THREE.Vector3(lerp(0.4, 0.9, a), 0.95, 0.0); }
  else if (t < 42 || (t >= 44.2 && t < 57.6) || t < 44.2) {
    const off = new THREE.Vector3(-5.6, 2.9, 3.9); let zoom = 1;
    if (t >= 34 && t < 42) zoom = 0.72; if (t >= 51.3 && t < 56) zoom = 0.75;
    if (t >= 42 && t < 50.3) zoom = lerp(1, 0.62, ease(prog(t, 43, 48.5)));
    cp = tgt.clone().add(off.multiplyScalar(zoom)); look = tgt.clone().add(new THREE.Vector3(0.9, 0.25, 0.1));
    if (t >= 34 && t < 42) { const k = Math.floor((t - 34) / 1.3333); const ang = [0, 0.35, -0.25, 0.2, -0.35, 0.1][k] || 0; cp.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0); cp.x += ang * 3; cp.y += Math.abs(ang) * 1.5 - 0.2; }
    if (t >= 51.3 && t < 56) { const k = Math.floor((t - 51.3) / 0.95); const ang = [0.3, -0.3, 0.25, -0.2, 0.1][k] || 0; cp.x += ang * 3; cp.y -= 0.3; }
  }
  if (t >= 57.6) {
    const a = ease(prog(t, 57.6, 59)); const base = new THREE.Vector3(topX - 3.2, N * RISE + 1.6, 4.6);
    cp = base; look = new THREE.Vector3(topX, N * RISE + 0.75, 0.3);
    if (t >= 60) { // pull back far, look down the staircase
      const r = ease(prog(t, 60, 66.5));
      const RV = window.RV || { cp: [topX - 13, N * RISE + 8.5, 11], look: [topX - 5, N * RISE - 3.5, 0] };
      cp = new THREE.Vector3(lerp(base.x, RV.cp[0], r), lerp(base.y, RV.cp[1], r), lerp(base.z, RV.cp[2], r));
      look = new THREE.Vector3(lerp(topX, RV.look[0], r), lerp(N * RISE + 0.75, RV.look[1], r), lerp(0.3, RV.look[2], r));
    }
  }
  cp.x += (rnd(Math.floor(t * 60)) - 0.5) * shake; cp.y += (rnd(Math.floor(t * 60) + 3) - 0.5) * shake;
  camera.position.copy(cp); camera.lookAt(look);
  key.shadow.camera.updateProjectionMatrix();
}

function proj(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function revealLabels(t) {
  const rows = [['HYPE', 'DAY 4', '#cfcfcf'], ['EGO', 'DAY 17', '#cfcfcf'], ['MOTIVATION', 'DAY 43', '#cfcfcf'], ['DISCIPLINE', 'DAY 365', RED]];
  const pa = easeOut(prog(t, 61.4, 61.9)); if (pa <= 0) return;
  const x0 = 170, w = 740, y0 = 1150 + 30 * (1 - pa), rh = 82;
  octx.save(); octx.globalAlpha = pa; octx.fillStyle = 'rgba(8,8,8,.72)'; octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 2;
  octx.beginPath(); octx.roundRect(x0, y0, w, 70 + rh * 4, 18); octx.fill(); octx.stroke();
  octx.font = `700 24px ${FONT}`; octx.letterSpacing = '8px'; octx.fillStyle = 'rgba(255,255,255,.55)'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText('365 STEPS · RESULTS', x0 + w / 2 + 4, y0 + 38);
  rows.forEach((r, i) => { const ra = prog(t, 61.7 + i * 0.3, 62.0 + i * 0.3); if (ra <= 0) return; const y = y0 + 70 + rh * i + rh / 2;
    octx.globalAlpha = pa * ra; octx.strokeStyle = 'rgba(255,255,255,.12)'; octx.beginPath(); octx.moveTo(x0 + 30, y - rh / 2); octx.lineTo(x0 + w - 30, y - rh / 2); octx.stroke();
    octx.font = `800 38px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'left'; octx.fillStyle = r[2];
    if (i === 3) { octx.shadowColor = REDA(1); octx.shadowBlur = 22; }
    octx.fillText(r[0], x0 + 40, y); octx.textAlign = 'right'; octx.fillText(r[1], x0 + w - 40, y);
    octx.shadowBlur = 0; octx.font = `600 26px ${FONT}`; octx.letterSpacing = '3px'; octx.fillStyle = i === 3 ? REDA(.9) : 'rgba(255,255,255,.4)'; octx.textAlign = 'center'; octx.fillText(i === 3 ? 'TOP' : 'QUIT', x0 + w / 2 + 40, y); });
  octx.restore();
}
window.renderFrame = function (t) {
  if (t < 67) { update(t); composer.render(); }
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < 67) octx.drawImage(renderer.domElement, 0, 0, W, H);
  header(t, dayAt(t));
  overlay(RED, 0.3 * pulse(t, 22.5, 0.35) + 0.18 * pulse(t, 67.9, 0.3));
  let punch = 0; if (t >= 34 && t < 42) punch = Math.exp(-((t - 34) % 1.3333) * 12); if (t >= 51.3 && t < 56) punch = Math.exp(-((t - 51.3) % 0.95) * 12);
  overlay('#fff', 0.14 * punch + 0.35 * pulse(t, 50, 0.25) + 0.3 * (pulse(t, 46.2, 0.12) + 0.6 * pulse(t, 46.45, 0.1)) + 0.25 * pulse(t, 57.1, 0.3));
  const tr = (c, w) => Math.max(0, 1 - Math.abs(t - c) / w); overlay('#000', Math.max(tr(67, 0.25), t < 0.15 ? 1 - t / 0.15 : 0));
  if (t >= 61.3 && t < 67) revealLabels(t);
  if (t >= 67) finalCard(t);
  // vignette + grain
  octx.save(); const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const k = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(k) * 300, -rnd(k + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => { /* refresh number textures now that fonts are loaded */ return true; });
