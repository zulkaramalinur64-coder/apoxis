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
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0f18);
scene.fog = new THREE.FogExp2(0x1a2130, 0.02);
const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1200);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(RW, RH, { samples: 4, type: THREE.HalfFloatType }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(RW, RH), 0.4, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());

// ================= helpers =================
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulse = (t, t0, d) => t < t0 ? 0 : Math.exp(-(t - t0) / d);
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const std = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

// ================= terrain =================
const PEAK_X = 60, PEAK_H = 32;
function ridge(x) { if (x <= 0) return 0.0; if (x <= PEAK_X) return PEAK_H * Math.pow(x / PEAK_X, 1.6); return Math.max(-2, PEAK_H - 0.9 * Math.pow(x - PEAK_X, 1.25)); }
function hT(x, z) {
  const r = ridge(x); const side = 0.05 * z * z * (1 + r / 10);
  const n = 0.3 * Math.sin(x * 0.7 + z * 0.3) + 0.2 * Math.sin(x * 1.3 - z * 1.1) + 0.12 * Math.sin(x * 2.9 + z * 2.3) + 0.6 * Math.sin(x * 0.21 + z * 0.17) * Math.sin(z * 0.31);
  return Math.max(-1.5, r - side) + n * (0.35 + 0.65 * r / PEAK_H) * (1 - 0.85 * Math.exp(-(((x - PEAK_X) / 3) ** 2)));
}
const slopeAt = x => (hT(x + 0.3, 0) - hT(x - 0.3, 0)) / 0.6;
{
  const g = new THREE.PlaneGeometry(240, 150, 240, 150); g.rotateX(-Math.PI / 2); g.translate(40, 0, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hT(p.getX(i), p.getZ(i)));
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const n = ng.attributes.normal, cols = new Float32Array(n.count * 3); const snow = new THREE.Color(0xe4ebf3), rock = new THREE.Color(0x3a3f4a), c = new THREE.Color();
  for (let i = 0; i < n.count; i += 3) { const ny = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3; const f = clamp((ny - 0.62) / 0.22); c.copy(rock).lerp(snow, f * f); for (let k = 0; k < 3; k++) cols.set([c.r, c.g, c.b], (i + k) * 3); }
  ng.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true })); m.receiveShadow = true; m.castShadow = true; scene.add(m);
}
// distant ranges
const farM = new THREE.MeshStandardMaterial({ color: 0x5b6577, roughness: 1, flatShading: true });
for (let i = 0; i < 14; i++) { const r = 18 + rnd(i) * 30, h = 25 + rnd(i + 3) * 45; const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6 + (i % 3)), farM); c.position.set(-60 + i * 18 + rnd(i + 7) * 10, h / 2 - 6, -90 - rnd(i + 9) * 70); c.rotation.y = rnd(i) * 3; scene.add(c); }
for (let i = 0; i < 8; i++) { const r = 15 + rnd(i + 20) * 20, h = 20 + rnd(i + 23) * 30; const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), farM); c.position.set(-40 + i * 22, h / 2 - 8, 70 + rnd(i + 29) * 40); scene.add(c); }
// sky domes
const skyTex = (stops) => canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyStorm = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex([[0, '#06080e'], [0.42, '#141a26'], [0.5, '#2a3242'], [1, '#1a1f2a']]), side: THREE.BackSide, fog: false, depthWrite: false })); scene.add(skyStorm);
const skyDawn = new THREE.Mesh(new THREE.SphereGeometry(880, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex([[0, '#0f1a35'], [0.3, '#3a3d6a'], [0.44, '#c06a78'], [0.5, '#ffb46b'], [0.56, '#ffd9a0'], [1, '#e7b48a']]), side: THREE.BackSide, fog: false, transparent: true, opacity: 0, depthWrite: false })); scene.add(skyDawn);
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshBasicMaterial({ color: 0xffe6b0, fog: false, transparent: true, opacity: 0 })); sunDisc.position.set(420, 40, -700); sunDisc.lookAt(0, 0, 0); scene.add(sunDisc);
// clouds sea
const cloudTex = canvasTex(1024, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
cloudTex.wrapS = cloudTex.wrapT = THREE.RepeatWrapping; cloudTex.repeat.set(3, 3);
const clouds = []; for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshBasicMaterial({ map: cloudTex, color: 0xffe4d0, transparent: true, opacity: 0, depthWrite: false, fog: false })); c.rotation.x = -Math.PI / 2; c.position.set(40, 20.5 + k * 0.6, 0); scene.add(c); clouds.push(c); }
// base camp + markers + summit flag
const tentM = [0xe8632b, 0xd9a21b, 0x2f6fb3].map(c => std(c, 0.8));
for (let i = 0; i < 6; i++) { const x = -9 + i * 1.6 + rnd(i) * 0.6, z = -4.5 - rnd(i + 2) * 2.5 + (i % 2) * 8.5; const t = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.0, 4), tentM[i % 3]); t.position.set(x, hT(x, z) + 0.5, z); t.rotation.y = Math.PI / 4 + rnd(i) * 0.4; t.castShadow = true; scene.add(t); }
const signTex = canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ddd'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#f2f2f2'; g.font = '800 64px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BASE CAMP', w / 2, h / 2 + 4); });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.56), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 })); sign.position.set(-2.5, hT(-2.5, 2.6) + 1.5, 2.6); scene.add(sign);
const poleM = std(0x222222, 0.5, 0.4), flagM = std(0xd8202f, 0.7, 0, { side: THREE.DoubleSide, emissive: 0x220000 });
function flag(x, z, s = 1) { const y = hT(x, z); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.03 * s, 1.6 * s, 8), poleM); p.position.set(x, y + 0.8 * s, z); p.castShadow = true; scene.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.6 * s, 0.38 * s), flagM); f.position.set(x + 0.3 * s, y + 1.4 * s, z); scene.add(f); p.position.y += 0; return f; }
[9, 19, 29, 52].forEach(x => flag(x, 1.7, 0.9)); const summitFlag = flag(PEAK_X + 0.4, -0.9, 1.4);
// snow / storm particles
const SN = 3500, snowGeo = new THREE.BufferGeometry(), snowPos = new Float32Array(SN * 3); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.8, depthWrite: false, map: canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }) })); snow.frustumCulled = false; scene.add(snow);
const ST = 2600, stGeo = new THREE.BufferGeometry(), stPos = new Float32Array(ST * 6); stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
const storm = new THREE.LineSegments(stGeo, new THREE.LineBasicMaterial({ color: 0xdfe8f5, transparent: true, opacity: 0.5, fog: false })); storm.frustumCulled = false; scene.add(storm);
// lights
const hemi = new THREE.HemisphereLight(0xaab8d8, 0x2a2a35, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xdfe6ff, 1.6); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 }); sun.shadow.bias = -0.0006;

// ================= characters (rig + 2D sticks) =================
const SHADOW_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
function tube(r, len) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 8), SHADOW_ONLY); c.position.y = -len / 2; c.castShadow = true; g.add(c); return g; }
function makeChar(red) {
  const root = new THREE.Group(); const pelvis = new THREE.Group(); pelvis.position.y = 0.47; root.add(pelvis);
  const spine = new THREE.Group(); pelvis.add(spine); const tor = tube(0.075, 0.4); tor.rotation.z = Math.PI; spine.add(tor);
  const neck = new THREE.Group(); neck.position.y = 0.46; spine.add(neck); { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 8), SHADOW_ONLY); hm.position.y = 0.17; hm.castShadow = true; neck.add(hm); }
  const legs = {}, arms = {};
  for (const [side, z] of [['L', 0.055], ['R', -0.055]]) {
    const sg = side === 'L' ? 1 : -1;
    const hip = new THREE.Group(); hip.position.set(0, 0, z); pelvis.add(hip); hip.add(tube(0.07, 0.22));
    const knee = new THREE.Group(); knee.position.y = -0.22; hip.add(knee); knee.add(tube(0.066, 0.22));
    const foot = new THREE.Group(); foot.position.y = -0.24; knee.add(foot); legs[side] = { hip, knee, z, foot };
    const sho = new THREE.Group(); sho.position.set(0, 0.38, sg * 0.07); spine.add(sho); sho.add(tube(0.062, 0.19));
    const el = new THREE.Group(); el.position.y = -0.19; sho.add(el); el.add(tube(0.058, 0.17));
    const hand = new THREE.Group(); hand.position.y = -0.19; el.add(hand); arms[side] = { sho, el, hand, s: sg, z0: sg * 0.07 };
  }
  scene.add(root);
  return { red, root, pelvis, spine, neck, legs, arms, bulk: 0, grey: 0, tag: null, tagCol: '#fff', tagA: 1 };
}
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
const SIT_SAD = { lean: 0.6, head: 0.55, py: -0.1, L: [1.5, -1.65, 0.15], R: [1.5, -1.65, 0.15], aL: [1.25, 0.35, 1.45, 0], aR: [1.25, 0.35, 1.45, 0] };
const SLUMP = { lean: 0.25, head: 0.45, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.05, 0.1, 0.05, 0], aR: [0.05, 0.1, 0.05, 0] };
const KNEEL = { lean: 0.55, head: 0.1, py: -0.2, L: [0.1, -1.5], R: [-0.05, -1.55], aL: [1.4, 0.25, 0.2, 0], aR: [1.2, 0.35, 0.3, 0] };
const PRONE = { lean: 0, head: -0.3, L: [0, 0, 0.1], R: [0, -0.2, 0.1], aL: [2.6, 0.35, 0.3, 0], aR: [0.4, 0.35, 0.8, 0] };
const PUSH_UP = { lean: 0, head: -0.4, L: [0.2, -0.3, 0.1], R: [0.1, -0.2, 0.1], aL: [1.5, 0.3, 0.1, 0], aR: [1.5, 0.3, 0.1, 0] };
const VICTORY = { lean: -0.06, head: -0.25, L: [0, 0, 0.14], R: [0, 0, 0.14], aL: [0.25, 2.55, 0, 0.2], aR: [0.25, 2.55, 0, 0.2] };
const SHIELD = { aL: [1.5, 0.2, 1.9, 0], aR: [0.3, 0.15, 0.4, 0] };
function gaitPose(ph, run) {
  const a = run ? 0.85 : 0.45, s = Math.sin(ph); const k1 = -(run ? 1.5 : 0.85) * Math.max(0, Math.sin(ph + 1.3)), k2 = -(run ? 1.5 : 0.85) * Math.max(0, Math.sin(ph + Math.PI + 1.3)); const arm = run ? 0.9 : 0.45;
  return { lean: run ? 0.22 : 0.05, head: run ? -0.1 : 0, py: -Math.abs(Math.cos(ph)) * (run ? 0.03 : 0.012), L: [a * s, k1, 0.05], R: [-a * s, k2, 0.05], aL: [-arm * s, 0.12, run ? 1.5 : 0.3, 0], aR: [arm * s, 0.12, run ? 1.5 : 0.3, 0] };
}
const climbPose = (ph, k = 1, storm = 0) => { const g = gaitPose(ph, false); const p = { ...g, lean: 0.28 * k + 0.18 * storm, head: -0.18 + 0.25 * storm, L: [g.L[0] * 1.15 + 0.12, g.L[1] * 1.2, 0.07], R: [g.R[0] * 1.15 + 0.12, g.R[1] * 1.2, 0.07] }; return storm > 0 ? mixPose(p, { ...p, ...SHIELD }, storm * 0.7) : p; };
const _m = new THREE.Matrix4(), _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _Z = new THREE.Vector3(), tmp = new THREE.Vector3();
function orient(ch, fwd, up = [0, 1, 0]) { _X.set(...fwd).normalize(); _Y.set(...up).normalize(); _Z.crossVectors(_X, _Y).normalize(); _Y.crossVectors(_Z, _X); _m.makeBasis(_X, _Y, _Z); ch.root.quaternion.setFromRotationMatrix(_m); }
function pelvisAt(ch, target) { ch.root.position.set(0, 0, 0); ch.root.updateMatrixWorld(true); ch.pelvis.getWorldPosition(tmp); ch.root.position.set(target[0] - tmp.x, target[1] - tmp.y, target[2] - tmp.z); }
function standOn(ch, x, z, fwd) { orient(ch, fwd); ch.root.position.set(x, hT(x, z), z); }

// ================= crowd + timeline =================
function heroX(t) {
  const K = [[0, 0], [4, 0], [13, 7], [26, 20], [42, 37.5], [47.5, 40.5], [54.5, 40.5], [58, 56.5], [60, 59.6], [70, 59.6]];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], prog(t, K[i][0], K[i + 1][0]));
  return 59.6;
}
const NF = 36; const EXC = ['TOO HARD', 'MY KNEES', 'MAYBE NEXT YEAR', "I'M TIRED", 'NO TIME', "IT'S COLD", 'LATER', 'NOT FOR ME', 'TOO FAR', "WHAT'S THE POINT", 'I GIVE UP', 'TOMORROW'];
const crowd = [];
for (let i = 0; i < NF; i++) {
  const ch = makeChar(i === 0); let tq;
  if (i === 0) tq = 1e9; else if (i === 1) tq = 43; else if (i === 2) tq = 45.5;
  else if (i < 13) tq = 6 + (i - 3) * 0.62 + rnd(i) * 0.3; else if (i < 25) tq = 13.5 + (i - 13) * 0.98 + rnd(i) * 0.4; else tq = 26.5 + (i - 25) * 1.33 + 0.2;
  const off = i === 0 ? 0 : i === 1 ? -6 : i === 2 ? 2.5 : -1.5 - rnd(i + 5) * 8 + (i % 3 === 0 ? 4.5 : 0);
  const z0 = i === 0 ? 0 : i === 1 ? -1.6 : i === 2 ? -1.2 : (rnd(i + 11) - 0.5) * 5;
  crowd.push({ ch, tq, off, z0, spd: i < 3 ? 1 : 0.94 + rnd(i + 17) * 0.12, exc: i === 1 ? "I CAN'T" : i === 2 ? "IT'S NOT WORTH IT" : EXC[i % EXC.length] });
}
const hero = crowd[0].ch;
function aliveCount(t) { return crowd.filter(f => f.tq > t).length; }
function displayCount(t) { const a = aliveCount(t); if (a <= 3) return a; return Math.round(3 + (a - 3) * 97 / 33); }
function figX(f, t) { const tight = lerp(1, 0.32, prog(t, 4, 40)); return heroX(Math.min(t, f.tq)) * f.spd + f.off * tight; }
function placeCrowd(t, storm) {
  for (let i = 0; i < NF; i++) {
    const f = crowd[i], ch = f.ch; ch.tag = null; ch.root.visible = true; ch.grey = 0;
    if (i === 0) continue;
    const zW = Math.max(0.6, 2.6 - 0.05 * heroX(t));
    const z = clamp(f.z0 * lerp(1, 0.35, prog(t, 4, 40)), -zW, zW);
    if (t < 4) { const x = f.off * 0.9 - 1.2; applyPose(ch, breathe(STAND, t + i, 1)); standOn(ch, x, z, [1, 0, (rnd(i) - 0.5) * 0.6]); continue; }
    if (t < f.tq) { const x = figX(f, t); applyPose(ch, climbPose(x * 3.2 + i, 1, storm)); standOn(ch, x, z, [1, 0, 0]); continue; }
    // quit
    const xq = figX(f, f.tq); const dt = t - f.tq; ch.grey = clamp(dt / 0.8);
    if (dt < 2.6) { ch.tag = f.exc; ch.tagCol = '#c9ccd2'; ch.tagA = prog(dt, 0, 0.25) * (1 - prog(dt, 2.2, 2.6)); }
    if (i === 1) { applyPose(ch, mixPose(STAND, SIT_SAD, ease(prog(dt, 0, 0.8)))); orient(ch, [0.3, 0, 1]); const y = hT(xq, z); pelvisAt(ch, [xq, y + lerp(0.5, 0.22, ease(prog(dt, 0, 0.8))), z]); continue; }
    if (dt < 0.9) { applyPose(ch, mixPose(climbPose(0, 1, storm), SLUMP, ease(dt / 0.9))); const a = ease(prog(dt, 0.2, 0.9)) * Math.PI; standOn(ch, xq, z, [Math.cos(a), 0, Math.sin(a) * 0.8]); continue; }
    const walk = Math.min(dt - 0.9, 4.5) * 0.9; const x = xq - walk;
    if (dt - 0.9 < 4.5) { applyPose(ch, { ...gaitPose(walk * 3.2 + i, false), lean: 0.1, head: 0.35 }); standOn(ch, x, z, [-1, 0, 0.1]); }
    else { applyPose(ch, breathe(SLUMP, t + i, 0.6)); standOn(ch, x, z, [-1, 0, 0.4]); }
  }
}
function placeHero(t, storm) {
  const ch = hero; ch.tag = null; ch.grey = 0; const x = heroX(t), y = hT(x, 0);
  if (t < 4) { applyPose(ch, breathe(STAND, t)); standOn(ch, -1.0, 0, [1, 0, 0.2]); return; }
  if (t < 47.5) { applyPose(ch, climbPose(x * 3.2, 1, storm)); standOn(ch, x, 0, [1, 0, 0]); return; }
  const sl = Math.atan(slopeAt(x)); const upP = [Math.cos(sl), Math.sin(sl), 0], fwdP = [Math.sin(sl), -Math.cos(sl), 0];
  if (t < 52) { // fall: stumble -> kneel -> face down
    const f1 = ease(prog(t, 47.5, 48.0)), f2 = ease(prog(t, 48.0, 48.6));
    if (f2 <= 0) { applyPose(ch, mixPose(climbPose(x * 3.2, 1, storm), KNEEL, f1)); standOn(ch, x, 0, [1, 0, 0]); ch.root.position.y += lerp(0, -0.2, f1); return; }
    applyPose(ch, mixPose(KNEEL, PRONE, f2)); const up = lerp3([0, 1, 0], upP, f2), fw = lerp3([1, 0, 0], fwdP, f2); orient(ch, fw, up); pelvisAt(ch, [x, y + lerp(0.3, 0.14, f2) + 0.02 * Math.sin(t * 3) * prog(t, 49, 50), 0]); return;
  }
  if (t < 54.5) { // rise: push up -> kneel -> stand
    const a = ease(prog(t, 52, 53.1)), b = ease(prog(t, 53.1, 54.4));
    if (b <= 0) { applyPose(ch, mixPose(PRONE, PUSH_UP, a)); const up = lerp3(upP, [Math.cos(sl + 0.5), Math.sin(sl + 0.5), 0], a); orient(ch, lerp3(fwdP, [0.5, -0.86, 0], a), up); pelvisAt(ch, [x, y + lerp(0.14, 0.3, a), 0]); return; }
    applyPose(ch, mixPose(KNEEL, climbPose(0, 1, storm), b)); const up = lerp3([Math.cos(sl + 0.5), Math.sin(sl + 0.5), 0], [0, 1, 0], b); orient(ch, lerp3([0.5, -0.86, 0], [1, 0, 0], b), up); pelvisAt(ch, [x, y + lerp(0.3, 0.47, b), 0]); return;
  }
  if (t < 59.2) { applyPose(ch, climbPose(x * 3.2, 1, storm * 0.5)); standOn(ch, x, 0, [1, 0, 0]); return; }
  const v = ease(prog(t, 59.2, 60.2)); applyPose(ch, breathe(mixPose(STAND, VICTORY, v), t)); standOn(ch, x, 0, [lerp(1, -0.2, v), 0, lerp(0, 1, v)]);
}

// ================= camera =================
const SEGT = 1.3333;
function camAt(t) {
  const hx = heroX(t), hy = hT(hx, 0); const H_ = (x, z = 0) => hT(x, z);
  if (t < 4) { const f = ease(t / 4); return { cp: lerp3([-15, 2.0, 15], [-12, 2.6, 12.5], f), look: lerp3([8, 7, 0], [10, 8.5, 0], f), fov: 50 }; }
  if (t < 13) return { cp: [hx - 1.5, hy + 2.3, 10.5], look: [hx + 3, hy + 1.6, 0], fov: 46 };
  if (t < 26) { const k = Math.floor((t - 13) / 3.25), u = ((t - 13) % 3.25) / 3.25;
    if (k === 0) return { cp: [hx - 2 + u, hy + 3, 12], look: [hx + 4, hy + 2.2, 0], fov: 46 };
    if (k === 1) return { cp: [hx + 6 - u, H_(hx + 6, 1.8) + 1.7, 3.6], look: [hx - 2, hy + 0.6, 0], fov: 50 };
    if (k === 2) return { cp: [hx + 1.8, hy + 0.6, 4.6 - u * 0.6], look: [hx - 1, hy + 1.3, 0], fov: 48 };
    return { cp: [hx - 9, hy + 9 + u, 17], look: [hx + 6, hy + 3, 0], fov: 46 }; }
  if (t < 42) { const k = Math.floor((t - 26) / SEGT) % 4, u = ((t - 26) % SEGT) / SEGT;
    if (k === 0) return { cp: [hx - 1.6 + u * 0.4, hy + 1.2, 3.3], look: [hx + 0.6, hy + 0.9, 0], fov: 48 };
    if (k === 1) return { cp: [hx - 4, hy + 0.2, 1.4], look: [hx + 2, hy + 2.2, 0], fov: 52 };
    if (k === 2) return { cp: [hx + 3.6, H_(hx + 3.6, 2) + 1.4, 2.0], look: [hx, hy + 0.9, 0], fov: 50 };
    return { cp: [hx - 3.5, hy + 4.5 + u, 9.5], look: [hx + 3, hy + 2, 0], fov: 46 }; }
  if (t < 47.5) { const u = prog(t, 42, 47.5); return { cp: [hx - 2.2 + u * 0.6, hy + 1.9, 6.2 - u * 1.4], look: [hx + 0.8, hy + 1.0, 0], fov: 46 }; }
  if (t < 52) { const u = ease(prog(t, 48, 52)); return { cp: [hx - lerp(2.4, 1.4, u), hy + lerp(1.3, 0.75, u), lerp(3.4, 2.2, u)], look: [hx + 0.3, hy + 0.35, 0], fov: 46 }; }
  if (t < 54.5) { const u = ease(prog(t, 52, 54.5)); return { cp: [hx + lerp(2.6, 2.0, u), H_(hx + 2.4) + 0.45, lerp(2.2, 1.6, u)], look: [hx, hy + lerp(0.5, 1.0, u), 0], fov: 50 }; }
  if (t < 56.2) return { cp: [hx - 5, hy + 0.6, 3.6], look: [hx + 3, hy + 3, 0], fov: 50 };
  if (t < 58) return { cp: [hx - 2.4, hy + 1.6, 6.5], look: [hx + 2, hy + 1.3, 0], fov: 46 };
  const px = 59.6, ph = hT(px, 0);
  if (t < 62) { const a = lerp(-1.0, 0.35, ease(prog(t, 58, 62))); const hx2 = heroX(t), hy2 = hT(hx2, 0); return { cp: [hx2 + 6.0 * Math.sin(a), hy2 + 1.2, 6.0 * Math.cos(a)], look: [hx2, hy2 + 1.3, 0], fov: 46 }; }
  const u = ease(prog(t, 62, 67)); const a = 0.35;
  return { cp: lerp3([px + 6.0 * Math.sin(a), ph + 1.2, 6.0 * Math.cos(a)], [px - 16, ph + 7, 26], u), look: lerp3([px, ph + 1.3, 0], [px - 2, ph - 3, 0], u), fov: lerp(46, 48, u) };
}

// ================= 2D stickmen =================
const _v = new THREE.Vector3(), _f = new THREE.Vector3();
function scrW(x, y, z) { _v.set(x, y, z); const w = _v.clone(); _v.project(camera); return { x: (_v.x + 1) / 2 * W, y: (1 - _v.y) / 2 * H, z: _v.z, w }; }
function scr(obj, x = 0, y = 0, z = 0) { _v.set(x, y, z); obj.localToWorld(_v); return scrW(_v.x, _v.y, _v.z); }
function mixHex(a, b, t) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; }
const DARK = '#0a0c10';
const poly = pts => { octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]); octx.closePath(); };
function drawSticks(list) {
  camera.updateMatrixWorld(); camera.getWorldDirection(_f);
  const L = list.filter(c => c.root.visible).map(c => { c.root.updateMatrixWorld(true); const p = scr(c.pelvis); return { c, d: p.w.clone().sub(camera.position).dot(_f), p }; })
    .filter(o => o.d > 0.25 && o.p.x > -200 && o.p.x < W + 200 && o.p.y > -300 && o.p.y < H + 300).sort((a, b) => b.d - a.d);
  for (const { c: ch, d } of L) {
    const k = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d); const b = Math.max(0, ch.bulk);
    if (k < 6) continue;
    const P = { head: scr(ch.neck, 0, 0.17, 0), neck: scr(ch.neck), pel: scr(ch.pelvis, 0, 0.02, 0) };
    for (const s of ['L', 'R']) { const A = ch.arms[s], Lg = ch.legs[s]; P['s' + s] = scr(A.sho); P['e' + s] = scr(A.el); P['h' + s] = scr(A.hand); P['p' + s] = scr(Lg.hip); P['k' + s] = scr(Lg.knee); P['f' + s] = scr(Lg.foot); }
    const far = P.sL.z > P.sR.z ? 'L' : 'R', near = far === 'L' ? 'R' : 'L';
    const ol = Math.max(1.5, Math.min(3, 0.012 * k) + 0.012 * k);
    const base = mixHex('#f6f7fa', '#6e7279', ch.grey), shade = mixHex('#d8dce3', '#5b5f66', ch.grey);
    const limbPoly = (p0, p1, w0, w1) => {
      const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy) || 1e-3, nx = -dy / len, ny = dx / len; const pts = [];
      pts.push([p0.x + nx * w0 / 2, p0.y + ny * w0 / 2], [p1.x + nx * w1 / 2, p1.y + ny * w1 / 2]); const a1 = Math.atan2(ny, nx);
      for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; pts.push([p1.x + Math.cos(an) * w1 / 2, p1.y + Math.sin(an) * w1 / 2]); }
      pts.push([p1.x - nx * w1 / 2, p1.y - ny * w1 / 2], [p0.x - nx * w0 / 2, p0.y - ny * w0 / 2]);
      for (let i = 1; i < 8; i++) { const an = a1 + Math.PI - Math.PI * i / 8; pts.push([p0.x + Math.cos(an) * w0 / 2, p0.y + Math.sin(an) * w0 / 2]); }
      return pts;
    };
    const shapes = []; const add = (pts, col) => shapes.push({ pts, col });
    const legS = (sd, col) => { add(limbPoly(P['p' + sd], P['k' + sd], 0.125 * k, 0.105 * k), col); add(limbPoly(P['k' + sd], P['f' + sd], 0.105 * k, 0.09 * k), col); };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], 0.11 * k, 0.09 * k), col); add(limbPoly(P['e' + sd], P['h' + sd], 0.1 * k, 0.08 * k), col); };
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2; const hs = Math.max(0.068 * k, sep), hw = 0.065 * k; const pts = [];
      const curve = sg => { for (let i = 0; i <= 8; i++) { const tt = i / 8; const w = lerp(hs, hw, tt); pts.push([N.x - ux * len * tt + sg * nx * w, N.y - uy * len * tt + sg * ny * w]); } };
      curve(1); for (let i = 1; i < 8; i++) { const f = Math.PI * i / 8; pts.push([Pv.x + nx * Math.cos(f) * hw - ux * Math.sin(f) * hw, Pv.y + ny * Math.cos(f) * hw - uy * Math.sin(f) * hw]); }
      const st = pts.length; curve(-1); const tail = pts.splice(st, 9).reverse(); pts.push(...tail);
      for (let i = 1; i < 8; i++) { const f = Math.PI - Math.PI * i / 8; pts.push([N.x + nx * Math.cos(f) * hs + ux * Math.sin(f) * hs * 0.45, N.y + ny * Math.cos(f) * hs + uy * Math.sin(f) * hs * 0.45]); }
      add(pts, col);
    };
    legS(far, shade); armS(far, shade); torso(base); legS(near, base); armS(near, base);
    const rHead = 0.165 * k;
    octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
    const glow = ch.red ? 'rgba(255,60,75,0.65)' : 'rgba(255,255,255,0.22)';
    if (ch.grey < 0.5 && k > 14) { octx.shadowColor = glow; octx.shadowBlur = (ch.red ? 0.45 : 0.25) * k; octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2;
      for (const sh of shapes) { poly(sh.pts); octx.fill(); octx.stroke(); } octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)'; }
    for (const sh of shapes) { poly(sh.pts); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill(); }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill();
    if (ch.tag && !CLEAN && ch.tagA > 0 && k > 10) { octx.globalAlpha = ch.tagA; octx.font = `800 ${Math.round(clamp(0.2 * k, 22, 40))}px Inter, sans-serif`; octx.letterSpacing = '4px'; octx.textAlign = 'center'; octx.textBaseline = 'bottom'; octx.shadowColor = 'rgba(0,0,0,.95)'; octx.shadowBlur = 14; octx.fillStyle = ch.tagCol; octx.fillText(ch.tag, P.head.x, P.head.y - rHead - 0.16 * k); }
    octx.restore();
  }
}

// ================= overlay =================
const FONT = 'Inter, sans-serif', RED = '#ff2a3d', REDA = a => `rgba(255,42,61,${a})`;
function text(s, x, y, size, weight, color, spacing = 0, alpha = 1, glow) { if (alpha <= 0) return; octx.save(); octx.globalAlpha *= alpha; octx.font = `${weight} ${size}px ${FONT}`; octx.letterSpacing = spacing + 'px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = glow || 'rgba(0,0,0,.9)'; octx.shadowBlur = glow ? 34 : 18; octx.fillStyle = color; octx.fillText(s, x + spacing / 2, y); octx.restore(); }
function overlay(c, a) { if (a <= 0.002) return; octx.save(); octx.globalAlpha = clamp(a); octx.fillStyle = c; octx.fillRect(0, 0, W, H); octx.restore(); }
function counter(t) {
  const a = prog(t, 3.4, 3.9) * (1 - prog(t, 66.7, 67)); if (a <= 0) return; const n = displayCount(t); const red = n === 1;
  const pop = 1 + 0.12 * Math.max(...crowd.slice(1).map(f => pulse(t, f.tq, 0.18) * (t >= f.tq ? 1 : 0)), 0) + 0.25 * pulse(t, 58.4, 0.5);
  octx.save(); octx.globalAlpha = a; text('STILL CLIMBING', W / 2, 220, 34, 700, 'rgba(255,255,255,.75)', 8);
  octx.translate(W / 2, 330); octx.scale(pop, pop); const bw = 300, bh = 150;
  octx.fillStyle = 'rgba(8,10,14,.6)'; octx.strokeStyle = red ? REDA(.95) : 'rgba(255,255,255,.5)'; octx.lineWidth = 3; if (red) { octx.shadowColor = REDA(.9); octx.shadowBlur = 26; }
  octx.beginPath(); octx.roundRect(-bw / 2, -bh / 2, bw, bh, 16); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `900 104px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? RED : '#fff'; if (red) { octx.shadowColor = REDA(1); octx.shadowBlur = 30; } octx.fillText(String(n), 0, 6); octx.restore();
  const alt = Math.round(1200 + Math.max(0, hT(heroX(t), 0)) * 239); text(`ALT ${alt.toLocaleString('en-US')} M`, W / 2, 445, 30, 700, 'rgba(255,255,255,.6)', 6, a);
}
const noiseCv = document.createElement('canvas'); noiseCv.width = 360; noiseCv.height = 640;
{ const nc = noiseCv.getContext('2d'); const id = nc.createImageData(360, 640); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } nc.putImageData(id, 0, 0); }
const LIGHTNING = [27.4, 31.4, 34.1, 38.1, 40.8, 44.2, 50.3];

// ================= master =================
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const stormK = prog(t, 25.5, 27) * (1 - prog(t, 53.5, 56.5)); const dawn = prog(t, 54.5, 58.5);
  const snowK = (1 - stormK) * (t < 26 ? 1 : 0) * prog(t, 2, 5);
  if (t < 67) {
    placeHero(t, stormK); placeCrowd(t, stormK);
    const cam = camAt(t); const shake = 0.05 * stormK + 0.06 * pulse(t, 55, 0.35) + 0.04 * pulse(t, 47.6, 0.3); const kk = Math.floor(t * 60);
    camera.fov = cam.fov; camera.aspect = W / H; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shake, cam.cp[1] + (rnd(kk + 3) - 0.5) * shake, cam.cp[2]); camera.lookAt(...cam.look);
    const hx = heroX(t), hy = hT(hx, 0);
    // atmosphere
    const lf = Math.max(0, ...LIGHTNING.map(l => pulse(t, l, 0.12) + 0.6 * pulse(t, l + 0.16, 0.1))) * (t > 26 && t < 52 ? 1 : 0);
    skyDawn.material.opacity = dawn; sunDisc.material.opacity = dawn; clouds.forEach((c, i) => { c.material.opacity = dawn * (0.9 - i * 0.2); c.material.map.offset.set(t * 0.004 * (i + 1), t * 0.002); });
    const fogStorm = new THREE.Color(0x2a3242), fogClear = new THREE.Color(0x1c2332), fogDawn = new THREE.Color(0xe8b48c);
    scene.fog.color.copy(fogClear).lerp(fogStorm, stormK).lerp(fogDawn, dawn); scene.fog.density = lerp(lerp(0.016, 0.055, stormK), 0.0035, dawn);
    hemi.color.setHex(0xaab8d8).lerp(new THREE.Color(0xffd2b0), dawn); hemi.intensity = lerp(lerp(0.95, 0.75, stormK), 1.1, dawn) + 2.5 * lf;
    sun.color.setHex(0xdfe6ff).lerp(new THREE.Color(0xffb070), dawn); sun.intensity = lerp(lerp(1.5, 0.5, stormK), 3.2, dawn);
    const sd = dawn > 0 ? [24, 10, -40] : [-12, 20, 14]; sun.position.set(hx + sd[0], hy + sd[1], sd[2]); sun.target.position.set(hx, hy, 0);
    // snow particles around the camera target
    snow.visible = snowK > 0.01; snow.material.opacity = 0.75 * snowK;
    if (snow.visible) { const cx = cam.look[0], cy = cam.look[1], cz = cam.look[2]; for (let i = 0; i < SN; i++) { const fall = (rnd(i + 5) * 10 + t * 0.8) % 10; snowPos.set([cx - 8 + rnd(i) * 16 + Math.sin(t + i) * 0.2, cy + 6 - fall, cz - 6 + rnd(i + 1) * 12], i * 3); } snowGeo.attributes.position.needsUpdate = true; }
    storm.visible = stormK > 0.01; storm.material.opacity = 0.42 * stormK;
    if (storm.visible) { const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z; for (let i = 0; i < ST; i++) { const span = 14; const u = (rnd(i + 2) * span + t * 22) % span; const bx = cx + 6 - u, by = cy - 3 + rnd(i + 9) * 7 - u * 0.15, bz = cz - 1 - rnd(i + 4) * 9; stPos.set([bx, by, bz, bx + 0.55, by + 0.08, bz], i * 6); } stGeo.attributes.position.needsUpdate = true; }
    summitFlag.rotation.y = Math.sin(t * 7) * 0.25;
    bloom.strength = 0.4 + 0.5 * dawn + 0.8 * lf;
    composer.render();
    octx.drawImage(renderer.domElement, 0, 0, W, H);
    overlay('#000', 0.35 * prog(t, 48.2, 49) * (1 - prog(t, 52, 52.6)));
    drawSticks(crowd.map(f => f.ch));
    overlay('#dfe8ff', 0.55 * lf);
    if (!CLEAN) counter(t);
  }
  if (!CLEAN) {
    // hook
    const h1 = prog(t, 0.5, 0.9) * (1 - prog(t, 3.4, 3.8)); const sc = lerp(1.25, 1, easeOut(prog(t, 0.5, 0.9)));
    octx.save(); octx.translate(W / 2, 900); octx.scale(sc, sc); text('100 started.', 0, 0, 96, 900, '#fff', 2, h1); octx.restore();
    text('Only one would reach the top.', W / 2, 1010, 44, 700, 'rgba(255,255,255,.85)', 1, prog(t, 1.6, 2.0) * (1 - prog(t, 3.4, 3.8)));
    text('Everyone has a reason', W / 2, TT ? 640 : 1560, 62, 800, '#fff', 1, prog(t, 48.7, 49.2) * (1 - prog(t, 51.6, 52)));
    text('to stop.', W / 2, TT ? 725 : 1645, 62, 800, '#fff', 1, prog(t, 49.3, 49.8) * (1 - prog(t, 51.6, 52)));
    text('He had one reason', W / 2, TT ? 640 : 1560, 62, 800, '#fff', 1, prog(t, 52.6, 53.0) * (1 - prog(t, 54.6, 54.95)));
    text('to keep going.', W / 2, TT ? 725 : 1645, 70, 900, RED, 2, prog(t, 53.3, 53.7) * (1 - prog(t, 54.6, 54.95)), REDA(1));
    text('THE TOP IS NEVER CROWDED.', W / 2, TT ? 1380 : 1560, 46, 800, '#fff', 4, prog(t, 63.2, 63.8) * (1 - prog(t, 66.6, 67)));
  }
  // flashes / transitions
  overlay('#fff', 0.85 * pulse(t, 55, 0.35) + 0.3 * pulse(t, 58.4, 0.4));
  overlay('#000', t > 54.75 && t < 55 ? 1 : 0);
  const tr = (c, w) => Math.max(0, 1 - Math.abs(t - c) / w); overlay('#000', Math.max(tr(67, 0.25), t < 0.4 ? 1 - t / 0.4 : 0));
  if (t >= 67) { overlay('#000', 1); const a1 = easeOut(prog(t, 67.2, 67.7));
    text('The top is', W / 2, 800 - 20 * (1 - a1), 72, 700, '#f2f2f2', 1, a1); text('never crowded.', W / 2, 890 - 20 * (1 - a1), 72, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 68.1, 68.2); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 68.1, 68.45))); octx.save(); octx.translate(W / 2, 1070); octx.scale(s2, s2); octx.globalAlpha = a2; octx.font = `900 126px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = REDA(1); octx.shadowBlur = 50 + 30 * pulse(t, 68.1, 0.6); octx.fillStyle = RED; octx.fillText('KEEP CLIMBING.', 2, 0); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 68.1, 0.3)); overlay('#000', prog(t, 69.4, 70)); }
  octx.save(); const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
