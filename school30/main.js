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
// ================= HOUSE CUTAWAY: HIM downstairs, YOU upstairs =================
const RW2 = 1.7, RZ0 = -1.3, RZ1 = 1.2, RH2 = 2.1, SLAB = 0.25, Y0 = RH2 + SLAB;
const house = new THREE.Group(); scene.add(house);
const edgeM = std(0xd9d2c4, 0.8);
const woodLight = woodTex.clone(); woodLight.needsUpdate = true; woodLight.repeat.set(2, 2);
function shell(y0, wallCol, floorCol) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW2 * 2, RZ1 - RZ0), std(floorCol, 0.8, 0, { map: woodLight })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, y0 + 0.001, (RZ0 + RZ1) / 2); fl.receiveShadow = true; house.add(fl);
  const wm = std(wallCol, 0.95, 0, { map: wallTex }); box(0.1, RH2, RZ1 - RZ0, wm, -RW2 - 0.05, y0 + RH2 / 2, (RZ0 + RZ1) / 2, house); box(0.1, RH2, RZ1 - RZ0, wm, RW2 + 0.05, y0 + RH2 / 2, (RZ0 + RZ1) / 2, house);
  return wm;
}
// slabs + cutaway edges
for (const y of [-SLAB / 2, RH2 + SLAB / 2, Y0 + RH2 + SLAB / 2]) box(RW2 * 2 + 0.3, SLAB, RZ1 - RZ0 + 0.1, std(0x2a2724, 0.9), 0, y, (RZ0 + RZ1) / 2 - 0.05, house);
for (const y of [-SLAB / 2, RH2 + SLAB / 2, Y0 + RH2 + SLAB / 2]) box(RW2 * 2 + 0.34, SLAB + 0.02, 0.06, edgeM, 0, y, RZ1 + 0.02, house);
for (const x of [-RW2 - 0.05, RW2 + 0.05]) box(0.14, Y0 + RH2 + SLAB * 2, 0.06, edgeM, x, (Y0 + RH2) / 2, RZ1 + 0.02, house);
// ---- lower room (HIM): warm, tidy ----
const wmL = shell(0, 0xd8cdb8, 0xc8a882);
box(0.75, RH2, 0.1, wmL, -RW2 + 0.375, RH2 / 2, RZ0, house); box(RW2 * 2 - 1.85, RH2, 0.1, wmL, 1.1 / 2 + 0.475 - 0.2 + 0.075, RH2 / 2, RZ0, house);
box(1.1, 0.95, 0.1, wmL, -0.4, 0.475, RZ0, house); box(1.1, 0.45, 0.1, wmL, -0.4, RH2 - 0.225, RZ0, house);
const skyL = new THREE.MeshBasicMaterial({ color: 0x0b1530, fog: false }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), skyL); p.position.set(-0.4, 1.3, RZ0 - 0.4); house.add(p); }
box(1.12, 0.05, 0.16, std(0xf1ece2, 0.6), -0.4, 0.95, RZ0 + 0.03, house); box(0.05, 0.7, 0.12, std(0xf1ece2, 0.6), -0.4, 1.3, RZ0 + 0.02, house);
// bed along x on the left
box(1.5, 0.3, 0.8, std(0x5a4636, 0.7), -0.95, 0.15, -0.85, house); box(1.46, 0.16, 0.76, std(0xefeae2, 0.9), -0.95, 0.38, -0.85, house); box(0.3, 0.09, 0.5, std(0xffffff, 0.9), -1.5, 0.5, -0.85, house); box(0.08, 0.6, 0.8, std(0x5a4636, 0.7), -1.68, 0.4, -0.85, house);
// pull-up bar on the back wall
const barY = 1.62; box(0.95, 0.035, 0.035, std(0x1a1a1a, 0.3, 0.8), 0.45, barY, -0.98, house); for (const x of [0.02, 0.88]) box(0.04, 0.04, 0.34, std(0x1a1a1a, 0.3, 0.8), x, barY, -1.12, house);
// desk + lamp + books + chair (right)
box(0.95, 0.04, 0.5, std(0x8a6a4a, 0.6), 1.15, 0.72, -1.0, house); for (const [x, z] of [[0.72, -1.2], [1.58, -1.2], [0.72, -0.8], [1.58, -0.8]]) box(0.04, 0.7, 0.04, std(0x3a2d24, 0.6), x, 0.35, z, house);
box(0.45, 0.04, 0.42, std(0x3d3330, 0.7), 1.15, 0.45, -0.32, house); box(0.45, 0.42, 0.04, std(0x3d3330, 0.7), 1.15, 0.68, -0.1, house);
const lampShadeM = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0x000000 }); { const s = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.13, 20, 1, true), lampShadeM); s.position.set(1.5, 1.08, -1.12); house.add(s); box(0.02, 0.32, 0.02, std(0x111111), 1.5, 0.9, -1.12, house); }
const lampL = new THREE.PointLight(0xffc98a, 0, 1.6, 2); lampL.position.set(1.45, 1.0, -1.0); house.add(lampL);
[0xb33a3a, 0x2f5d8a, 0xd8c7a0, 0x3d6b4f].forEach((c, i) => box(0.05, 0.22, 0.17, std(c, 0.8), 0.75 + i * 0.06, 0.85, -1.15, house));
// calendar (Xs drawn in 2D)
const CAL = { x: 1.15, y: 1.5, z: RZ0 + 0.06, w: 0.56, h: 0.44 };
{ const tx = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff2a3d'; g.fillRect(0, 0, w, 36); g.fillStyle = '#fff'; g.font = '700 24px sans-serif'; g.textAlign = 'center'; g.fillText('MY 60 DAYS', w / 2, 26); g.strokeStyle = '#b9b2a6'; g.lineWidth = 2; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(10 + i * 33.7, 44); g.lineTo(10 + i * 33.7, 192); g.stroke(); } for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(10, 44 + j * 37); g.lineTo(246, 44 + j * 37); g.stroke(); } });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(CAL.w, CAL.h), std(0xffffff, 0.9, 0, { map: tx })); p.position.set(CAL.x, CAL.y, CAL.z); house.add(p); }
// plant + rug
{ const pl = new THREE.Group(); pl.position.set(1.42, 0, 0.85); house.add(pl); box(0.24, 0.28, 0.24, std(0xd8d2c8, 0.8), 0, 0.14, 0, pl); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), std(0x2f6b3a, 0.9)); lf.position.y = 0.5; lf.scale.set(1, 1.3, 1); lf.castShadow = true; pl.add(lf); }
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(0.7, 40), std(0x8c3b3b, 1)); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.004, 0.2); rug.receiveShadow = true; house.add(rug); }
// lights lower
const sunL = new THREE.SpotLight(0xffc68a, 0, 9, 0.6, 0.5, 1); sunL.position.set(-0.6, 2.3, -3.6); sunL.target.position.set(0.3, 0, 0.3); house.add(sunL, sunL.target); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -0.0008;
const fillL = new THREE.SpotLight(0xffe7cc, 0, 2.6, 1.25, 0.8, 1); fillL.position.set(0, RH2 - 0.05, 0.4); fillL.target.position.set(0, 0, -0.2); house.add(fillL, fillL.target);
// ---- upper room (YOU): dark gamer room ----
const wmU = shell(Y0, 0x2c2638, 0x4a4048);
box(RW2 * 2, RH2, 0.1, wmU, 0, Y0 + RH2 / 2, RZ0, house);
const blindTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1b1822'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2a2533' : '#3a3445'; g.fillRect(0, i * 8, w, 6); } });
const blindM = new THREE.MeshStandardMaterial({ map: blindTex, emissive: 0x000000, roughness: 0.9 }); { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), blindM); b.position.set(0.85, Y0 + 1.35, RZ0 + 0.06); house.add(b); }
const ledM = new THREE.MeshBasicMaterial({ color: 0xff3df0, fog: false }); box(RW2 * 2 - 0.1, 0.03, 0.03, ledM, 0, Y0 + RH2 - 0.06, RZ0 + 0.08, house);
[[-1.3, 0xff2a8a], [-0.55, 0x2ad4ff], [0.15, 0xffc02a]].forEach(([x, c]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), std(c, 0.8, 0, { emissive: c, emissiveIntensity: 0.15 })); p.position.set(x, Y0 + 1.5, RZ0 + 0.06); p.rotation.z = (rnd(x * 9) - 0.5) * 0.12; house.add(p); });
// gaming desk + monitor + tower + chair (left)
box(1.15, 0.04, 0.55, std(0x151518, 0.4), -1.05, Y0 + 0.72, -1.0, house); for (const [x, z] of [[-1.55, -1.2], [-0.55, -1.2], [-1.55, -0.78], [-0.55, -0.78]]) box(0.04, 0.7, 0.04, std(0x0d0d10, 0.4), x, Y0 + 0.35, z, house);
box(0.62, 0.36, 0.03, std(0x0b0b0b, 0.4), -1.05, Y0 + 1.02, -1.18, house);
const monM = new THREE.MeshBasicMaterial({ color: 0x111111 }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.32), monM); p.position.set(-1.05, Y0 + 1.02, -1.162); house.add(p); }
box(0.06, 0.12, 0.06, std(0x0b0b0b), -1.05, Y0 + 0.8, -1.18, house);
box(0.2, 0.42, 0.42, std(0x101014, 0.3, 0.5), -0.25, Y0 + 0.21, -1.02, house); const rgbM = new THREE.MeshBasicMaterial({ color: 0x8a5cff }); box(0.012, 0.36, 0.36, rgbM, -0.144, Y0 + 0.21, -1.02, house);
box(0.48, 0.06, 0.46, std(0x1d1d24, 0.6), -1.05, Y0 + 0.46, -0.32, house); box(0.5, 0.62, 0.06, std(0xb2142c, 0.6), -1.05, Y0 + 0.82, -0.08, house);
// bed along x on the right, messy
box(1.5, 0.3, 0.8, std(0x2a2430, 0.7), 0.95, Y0 + 0.15, -0.85, house); box(1.46, 0.16, 0.76, std(0x9c97a6, 0.9), 0.95, Y0 + 0.38, -0.85, house); box(0.3, 0.09, 0.5, std(0xbdb8c6, 0.9), 1.5, Y0 + 0.5, -0.85, house); box(0.08, 0.6, 0.8, std(0x2a2430, 0.7), 1.68, Y0 + 0.4, -0.85, house);
// mess
const messM = [std(0xb8202c, 0.4, 0.5), std(0xb9bec4, 0.3, 0.8), std(0x8a6b48, 0.9), std(0x3a4c6a, 1), std(0x2bd46a, 0.4, 0.5)];
[[-0.3, 0.2, 0], [0.4, 0.6, 1], [0.9, -0.1, 3], [-0.6, 0.75, 2], [1.2, 0.5, 4], [-1.4, 0.4, 3], [0.1, -0.35, 2], [-0.8, -0.78, 0], [-0.7, -0.95, 4]].forEach(([x, z, k], i) => {
  let m; if (k === 2) { m = box(0.36, 0.04, 0.36, messM[2], x, Y0 + 0.02, z, house); m.rotation.y = rnd(i) * 2; } else if (k === 3) { m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), messM[3]); m.scale.set(1.4, 0.25, 1); m.position.set(x, Y0 + 0.03, z); house.add(m); }
  else { m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 12), messM[k]); m.position.set(x, Y0 + (z < -0.7 ? 0.8 : 0.03), z); if (z > -0.7) { m.rotation.z = Math.PI / 2; } house.add(m); } m.castShadow = true; });
const monL = new THREE.PointLight(0x7a8cff, 0, 1.4, 2); monL.position.set(-1.05, Y0 + 1.0, -0.7); house.add(monL);
const ledL1 = new THREE.PointLight(0xff3df0, 0, 2.0, 2); ledL1.position.set(-0.8, Y0 + 1.9, -0.9); house.add(ledL1);
const ledL2 = new THREE.PointLight(0x3a6bff, 0, 2.0, 2); ledL2.position.set(0.9, Y0 + 1.9, -0.9); house.add(ledL2);
const fillU = new THREE.SpotLight(0xd8d0ff, 0, 2.6, 1.25, 0.8, 1); fillU.position.set(0, Y0 + RH2 - 0.05, 0.4); fillU.target.position.set(0, Y0, -0.2); house.add(fillU, fillU.target);
const lampU = new THREE.PointLight(0xffc98a, 0, 1.4, 2); lampU.position.set(-0.75, Y0 + 1.05, -0.95); house.add(lampU);
const lampUM = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0x000000 }); { const s = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.11, 18, 1, true), lampUM); s.position.set(-0.68, Y0 + 1.03, -1.15); house.add(s); box(0.02, 0.28, 0.02, std(0x111111), -0.68, Y0 + 0.87, -1.15, house); }
const hemiH = new THREE.HemisphereLight(0xb8c4e0, 0x241f1c, 0.6); house.add(hemiH);
const PHONE_U = [0.35, Y0 + 0.5, -0.65];
// beds for 2D blanket
const BED_L = { x0: -0.95, x1: -0.2, z0: -1.23, z1: -0.47, y: 0.58, yb: 0.38, col: ['#e9e2d4', '#cfc6b6', '#bcb3a3'], pel: [-0.92, 0.6, -0.85], up: [-1, 0, 0] };
const BED_U = { x0: 0.2, x1: 0.95, z0: -1.23, z1: -0.47, y: Y0 + 0.58, yb: Y0 + 0.38, col: ['#5d5670', '#4a4459', '#3e394b'], pel: [0.92, Y0 + 0.6, -0.85], up: [1, 0, 0] };
function houseLights(t, low, up) { // low/up: {sun, fill, sky, lamp}, {fill, led, mon, lamp, blind}
  sunL.intensity = low.sun * 7; fillL.intensity = low.fill * 7; skyL.color.setHex(low.sky); lampL.intensity = low.lamp * 3; lampShadeM.emissive.setHex(0xffc98a).multiplyScalar(clamp(low.lamp / 1.5));
  fillU.intensity = up.fill * 7; const fl = 0.75 + 0.25 * Math.sin(t * 17) * Math.sin(t * 5.3);
  ledL1.intensity = up.led * 3; ledL2.intensity = up.led * 3; ledM.color.setHex(up.led > 0 ? 0xff3df0 : 0x332233); monL.intensity = up.mon * 3 * fl; monM.color.setHex(0x0a0a0a).lerp(_cc.setHex(0xffffff), clamp(up.mon / 2) * fl); MON2.color.setHex(0x0a0a0a).lerp(_cc.setHex(0xffffff), clamp(up.mon / 2)); RGB_KB.material.color.setHex(up.led > 0 ? 0x8a5cff : 0x1a1a1a);
  const night = low.sky === 0x0b1530 || low.sky === 0x2a1c3a; skyBigM.color.setHex(low.sky === 0xcfe2ff ? 0x8fb6e8 : low.sky === 0xffa86a ? 0xd8805a : low.sky === 0x2a1c3a ? 0x2a1c3a : 0x0a1024); starM.opacity = night ? 1 : 0; moonM.opacity = night ? 1 : 0; cityWinM.color.setHex(night ? 0xffcf8a : 0x6a6e78); streetL.intensity = night ? 6 : 0;
  rgbM.color.setHex(up.led > 0 ? 0x8a5cff : 0x222222); lampU.intensity = up.lamp * 3; lampUM.emissive.setHex(0xffc98a).multiplyScalar(clamp(up.lamp / 1.2)); blindM.emissive.setHex(0x554e60).multiplyScalar(up.blind || 0);
}
const _cc = new THREE.Color();

// ================= LECTURE HALL (tiered) =================
const HX = 60; const hall = new THREE.Group(); hall.position.x = HX; scene.add(hall);
const TIERS = [0, 1, 2, 3].map(i => ({ h: i * 0.32, zc: -1.0 + i * 1.3 }));
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), std(0x4b4f58, 0.85)); fl.rotation.x = -Math.PI / 2; fl.position.z = 0.4; fl.receiveShadow = true; hall.add(fl); }
const tierM = std(0x5a5f6b, 0.85), deskM = std(0xd9dde3, 0.5), benchM = std(0x2b2f38, 0.6), legM = std(0x15171b, 0.4, 0.6);
TIERS.forEach(({ h, zc }, i) => { if (i) box(6.6, h, 1.3, tierM, 0, h / 2, zc, hall); box(6.6, 0.025, 0.05, std(0xff2a3d, 0.5, 0, { emissive: 0x550000 }), 0, h + 0.012, zc - 0.63, hall);
  box(6.2, 0.05, 0.45, deskM, 0, h + 0.74, zc - 0.42, hall); for (const x of [-3, -1, 1, 3]) box(0.05, 0.72, 0.05, legM, x * 0.98, h + 0.36, zc - 0.42, hall);
  box(6.2, 0.05, 0.36, benchM, 0, h + 0.45, zc + 0.32, hall); box(6.2, 0.4, 0.04, benchM, 0, h + 0.7, zc + 0.52, hall); });
const hwM = std(0xe6e9ee, 0.95, 0, { map: wallTex }); box(7, 3.8, 0.12, hwM, 0, 1.9, -3.3, hall); box(7, 4.8, 0.12, hwM, 0, 2.4, 3.75, hall); box(0.12, 4.8, 7.1, hwM, -3.4, 2.4, 0.2, hall);
// right wall with tall windows
box(0.12, 1.0, 7.1, hwM, 3.4, 0.5, 0.2, hall); box(0.12, 1.2, 7.1, hwM, 3.4, 4.2, 0.2, hall); for (const z of [-3.0, -1.4, 0.2, 1.8, 3.4]) box(0.12, 2.6, 0.5, hwM, 3.4, 2.3, z, hall);
const hallSky = new THREE.MeshBasicMaterial({ color: 0xcfe2ff, fog: false }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.2), hallSky); p.rotation.y = -Math.PI / 2; p.position.set(4.2, 2.3, 0.2); hall.add(p); }
const wbTex = canvasTex(1024, 360, (g, w, h) => { g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, w, h); g.font = '600 50px sans-serif'; g.fillStyle = '#1f4fb5'; g.fillText('CHAPTER 7', 40, 70); g.fillText('f(x) = 3x² − 2', 40, 160); g.fillText('f(2) = ?', 40, 250); g.fillStyle = '#d0202f'; g.font = '800 56px sans-serif'; g.fillText('TEST FRIDAY!', 560, 200); g.strokeStyle = '#d0202f'; g.lineWidth = 6; g.beginPath(); g.ellipse(745, 182, 230, 62, -0.04, 0, 7); g.stroke(); });
const wbExam = canvasTex(1024, 360, (g, w, h) => { g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#d0202f'; g.font = '900 120px sans-serif'; g.fillText('EXAM', w / 2, 150); g.fillStyle = '#1f4fb5'; g.font = '700 56px sans-serif'; g.fillText('60 MIN  ·  NO PHONES', w / 2, 270); });
const wb = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.55), new THREE.MeshStandardMaterial({ map: wbTex, roughness: 0.4 })); wb.position.set(0, 1.75, -3.23); hall.add(wb); box(4.5, 1.65, 0.04, std(0xaab0b8, 0.3, 0.7), 0, 1.75, -3.26, hall);
for (const x of [-2, 0, 2]) for (const z of [-1.5, 1.0, 3.0]) { const p = box(1.0, 0.04, 0.5, new THREE.MeshBasicMaterial({ color: 0xf4f7ff }), x, 4.75, z, hall); p.castShadow = false; }
hall.add(new THREE.HemisphereLight(0xeef2ff, 0x30333a, 1.0));
const hallSun = new THREE.DirectionalLight(0xffe0b8, 2.6); hallSun.position.set(8, 5, -0.5); hallSun.target.position.set(0, 0, 0.5); hall.add(hallSun, hallSun.target); hallSun.castShadow = true; hallSun.shadow.mapSize.set(1024, 1024); Object.assign(hallSun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); hallSun.shadow.bias = -0.0008;
{ const k = new THREE.DirectionalLight(0xffffff, 0.9); k.position.set(-2, 6, -4); hall.add(k); }
const SEATX = [-2.1, -0.7, 0.7, 2.1];
const hallSeat = (tier, xi) => [HX + SEATX[xi], TIERS[tier].h + 0.57, TIERS[tier].zc + 0.28];
const hallPaper = (tier, xi) => ({ x: HX + SEATX[xi], y: TIERS[tier].h + 0.768, z: TIERS[tier].zc - 0.4 });
function sitHall(ch, pose, tier, xi) { applyPose(ch, pose); orient(ch, [0, 0, -1]); pelvisAt(ch, hallSeat(tier, xi)); }
const YOU_SEAT = [3, 3], HIM_SEAT = [1, 2];
const MATE_SEATS = [[0, 1], [0, 3], [1, 0], [1, 3], [2, 1], [2, 2], [3, 1]];
const mates = MATE_SEATS.map(() => { const m = makeChar(false); m.mate = true; return m; });
const ALL = [you, him, ...mates];

// ================= DETAILS =================
function cyl(r1, r2, h, mat, x, y, z, parent, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function sph(r, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; }
function plane(w, h, mat, x, y, z, parent, ry = 0, rx = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; parent.add(m); return m; }
const texMat = (w, h, draw, extra = {}) => std(0xffffff, 0.85, 0, { map: canvasTex(w, h, draw), ...extra });
const BOOKC = [0xb33a3a, 0x2f5d8a, 0xd8c7a0, 0x3d6b4f, 0x222222, 0x8a5a2b, 0xe0e0e0, 0x6a3d7a, 0xc9a227, 0x2c3e50];
function books(x0, y, z, n, parent, depth = 0.15, seed = 0) { let x = x0; for (let i = 0; i < n; i++) { const w = 0.03 + rnd(i + seed) * 0.025, h = 0.16 + rnd(i * 3 + seed) * 0.08; const b = box(w, h, depth, std(BOOKC[(i + seed) % 10], 0.8), x + w / 2, y + h / 2, z, parent); if (i === n - 2) b.rotation.z = 0.25; x += w + 0.004; } return x; }
// ---- outside the house: sky, stars, moon, city, ground, roof, brick ----
const skyTex2 = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#d8d8e0'); gr.addColorStop(1, '#bdbdc8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const skyBigM = new THREE.MeshBasicMaterial({ map: skyTex2, color: 0x0a1024, fog: false }); plane(80, 40, skyBigM, 0, 12, -22, house);
const starGeo = new THREE.BufferGeometry(); { const p = []; for (let i = 0; i < 400; i++) p.push((rnd(i) - 0.5) * 60, 3 + rnd(i + 7) * 25, -21); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 1, fog: false }); house.add(new THREE.Points(starGeo, starM));
const moonM = new THREE.MeshBasicMaterial({ color: 0xfff4d8, fog: false, transparent: true }); { const m = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), moonM); m.position.set(-5.5, 9.5, -20.5); house.add(m); }
const cityWinM = new THREE.MeshBasicMaterial({ color: 0xffcf8a, fog: false }), cityM2 = new THREE.MeshBasicMaterial({ color: 0x0b0d14, fog: false });
for (let i = 0; i < 22; i++) { const bw = 1.4 + rnd(i) * 1.8, bh = 2 + rnd(i + 5) * 6, x = -16 + i * 1.6 + rnd(i + 2) * 0.6, z = -14 - rnd(i + 3) * 4; const b = plane(bw, bh, cityM2, x, bh / 2 - 0.3, z, house);
  for (let j = 0; j < 14; j++) if (rnd(i * 31 + j) > 0.45) { const q = plane(0.18, 0.24, cityWinM, -bw / 2 + 0.25 + rnd(i + j * 7) * (bw - 0.5), -bh / 2 + 0.5 + rnd(j * 5 + i * 3) * (bh - 1), 0.01, b); } }
{ const grass = plane(60, 30, std(0x1f3a22, 0.95), 0, -0.26, -5, house, 0, -Math.PI / 2); const walk = plane(60, 1.4, std(0x5e5a56, 0.9), 0, -0.25, 2.2, house, 0, -Math.PI / 2); plane(60, 3, std(0x1d1d20, 0.9), 0, -0.255, 4.4, house, 0, -Math.PI / 2);
  for (const x of [-3.2, -2.6, 2.7, 3.3]) sph(0.35, std(0x24452a, 0.9), x, 0.0, 0.6, house, 1, 0.8, 1); }
const brickTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5c3a2e'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const x = c * 32 + (r % 2) * 16, y = r * 16; const v = 70 + Math.random() * 40; g.fillStyle = `rgb(${v + 60},${v},${v - 20})`; g.fillRect(x + 1, y + 1, 30, 14); } }); brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping; brickTex.repeat.set(2, 6);
const brickM = std(0xffffff, 0.9, 0, { map: brickTex });
for (const s of [-1, 1]) box(0.35, Y0 + RH2 + 0.5, RZ1 - RZ0 + 0.4, brickM, s * (RW2 + 0.3), (Y0 + RH2) / 2 - 0.05, (RZ0 + RZ1) / 2 - 0.15, house);
{ const roofM = std(0x2b2f3a, 0.8); const yb = Y0 + RH2 + SLAB; for (const s of [-1, 1]) { const r = box(2.45, 0.12, RZ1 - RZ0 + 0.5, roofM, s * 1.0, yb + 0.62, (RZ0 + RZ1) / 2 - 0.1, house); r.rotation.z = -s * 0.55; }
  const gable = new THREE.Shape(); gable.moveTo(-1.95, 0); gable.lineTo(1.95, 0); gable.lineTo(0, 1.25); gable.lineTo(-1.95, 0); const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), std(0xd9d2c4, 0.8)); gm.position.set(0, yb, RZ1 + 0.03); house.add(gm);
  const atticWin = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: 0x1a2238 })); atticWin.position.set(0, yb + 0.5, RZ1 + 0.04); house.add(atticWin); box(0.12, 0.6, 0.12, brickM, 1.1, yb + 1.1, -0.4, house); }
// street lamp
{ box(0.07, 3.6, 0.07, std(0x15161a, 0.4, 0.6), 2.6, 1.55, 1.9, house); box(0.5, 0.05, 0.05, std(0x15161a, 0.4, 0.6), 2.4, 3.35, 1.9, house); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); b.position.set(2.2, 3.28, 1.9); house.add(b); }
const streetL = new THREE.PointLight(0xffc98a, 6, 4, 2); streetL.position.set(2.2, 3.1, 2.0); house.add(streetL);
// ---- lower room (HIM) details ----
{ const H0 = 0, g = house;
  // baseboards + ceiling lamp + switch + outlet
  box(RW2 * 2, 0.07, 0.02, std(0xf1ece2, 0.6), 0, H0 + 0.035, RZ0 + 0.06, g); box(0.02, 0.07, RZ1 - RZ0, std(0xf1ece2, 0.6), -RW2 + 0.01, H0 + 0.035, (RZ0 + RZ1) / 2, g);
  cyl(0.005, 0.005, 0.3, std(0x111111), 0, H0 + RH2 - 0.15, 0, g); cyl(0.05, 0.18, 0.12, std(0xe8e2d4, 0.6), 0, H0 + RH2 - 0.34, 0, g);
  box(0.06, 0.09, 0.01, std(0xf5f5f5, 0.5), 0.62, 1.05, RZ0 + 0.06, g); box(0.07, 0.05, 0.01, std(0xf5f5f5, 0.5), -1.45, 0.25, RZ0 + 0.06, g);
  // curtains + sill plant + outside tree
  for (const x of [-1.03, 0.23]) { const c = box(0.16, 0.95, 0.04, std(0x8c6f55, 0.95), x, 1.35, RZ0 + 0.1, g); }
  box(0.9, 0.025, 0.025, std(0x222222, 0.4, 0.6), -0.4, 1.83, RZ0 + 0.1, g); cyl(0.04, 0.03, 0.07, std(0xc46a3a, 0.8), -0.75, 1.01, RZ0 + 0.06, g); sph(0.05, std(0x3c7a3e, 0.9), -0.75, 1.08, RZ0 + 0.06, g);
  const treeM = new THREE.MeshBasicMaterial({ color: 0x0c1a12, fog: false }); sph(0.7, treeM, -0.05, 1.5, RZ0 - 1.8, g, 1, 1.2, 0.3); box(0.12, 1.2, 0.05, treeM, -0.1, 0.6, RZ0 - 1.75, g);
  const nb = plane(1.2, 1.6, new THREE.MeshBasicMaterial({ color: 0x141820, fog: false }), -1.0, 1.0, RZ0 - 2.4, g); for (let j = 0; j < 4; j++) plane(0.18, 0.22, cityWinM, -0.35 + (j % 2) * 0.4, 0.25 - Math.floor(j / 2) * 0.45, 0.01, nb);
  // shelf left of window with books + trophy
  box(0.6, 0.03, 0.18, std(0x6b4b33, 0.7), -1.35, 1.45, RZ0 + 0.1, g); books(-1.63, 1.465, RZ0 + 0.1, 7, g, 0.14, 2);
  { const gold = std(0xd8a93a, 0.25, 0.9, { emissive: 0x2a1a00 }); cyl(0.04, 0.05, 0.04, gold, -1.13, 1.485, RZ0 + 0.1, g); cyl(0.012, 0.012, 0.07, gold, -1.13, 1.54, RZ0 + 0.1, g); cyl(0.06, 0.025, 0.08, gold, -1.13, 1.61, RZ0 + 0.1, g); }
  // shelf above desk + books + jar + clock
  box(0.85, 0.03, 0.18, std(0x6b4b33, 0.7), 1.2, 1.86, RZ0 + 0.1, g); books(0.8, 1.875, RZ0 + 0.1, 9, g, 0.14, 5); cyl(0.04, 0.04, 0.1, std(0xbfe0ff, 0.1, 0, { transparent: true, opacity: 0.6 }), 1.5, 1.925, RZ0 + 0.1, g);
  { const c = cyl(0.11, 0.11, 0.025, std(0xf4f4f4, 0.5), -0.4, 1.95, RZ0 + 0.06, g, 24); c.rotation.x = Math.PI / 2; box(0.012, 0.07, 0.01, std(0x111111), -0.4, 1.975, RZ0 + 0.08, g); box(0.05, 0.012, 0.01, std(0x111111), -0.38, 1.95, RZ0 + 0.08, g); }
  // sticky notes next to calendar
  [[0.78, 1.55, 0xfff36b], [0.84, 1.42, 0xff9ec7], [0.76, 1.32, 0x9effa8]].forEach(([x, y, c], i) => { const p = plane(0.08, 0.08, std(c, 0.9), x, y, RZ0 + 0.065, g); p.rotation.z = (rnd(i) - 0.5) * 0.3; });
  // motivation poster on the right wall
  plane(0.42, 0.56, texMat(256, 340, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff2a3d'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.fillText('NO', w / 2, 120); c.fillText('DAYS', w / 2, 180); c.fillStyle = '#ff2a3d'; c.fillText('OFF', w / 2, 240); c.fillStyle = '#888'; c.font = '600 18px sans-serif'; c.fillText('1% BETTER EVERY DAY', w / 2, 300); }), RW2 - 0.005, 1.3, -0.1, g, -Math.PI / 2);
  // jacket on a hook (left wall), slippers, nightstand + alarm clock
  box(0.02, 0.02, 0.08, std(0x222222, 0.4, 0.6), -RW2 + 0.04, 1.6, 0.6, g); box(0.04, 0.5, 0.32, std(0x2d4a6b, 0.95), -RW2 + 0.06, 1.33, 0.6, g);
  box(0.32, 0.4, 0.34, std(0x6b4b33, 0.7), -1.48, 0.2, -0.2, g); box(0.28, 0.02, 0.01, std(0x3a2a1e), -1.48, 0.28, -0.03, g);
  box(0.12, 0.07, 0.05, std(0x151515, 0.4), -1.48, 0.435, -0.2, g); const alarmD = box(0.09, 0.035, 0.005, new THREE.MeshBasicMaterial({ color: 0xff3030 }), -1.48, 0.44, -0.174, g);
  for (const dx of [0, 0.1]) box(0.08, 0.03, 0.17, std(0x5a6a7a, 0.95), -0.55 + dx, 0.015, -0.25, g);
  // dumbbells, rolled mat, backpack, water bottle, laptop
  for (const dz of [0, 0.15]) { cyl(0.012, 0.012, 0.2, std(0x222222, 0.4, 0.8), 1.0, 0.04, -0.45 + dz, g).rotation.x = 0; const a = cyl(0.04, 0.04, 0.05, std(0x111111, 0.5), 0.92, 0.04, -0.45 + dz, g); a.rotation.z = Math.PI / 2; const b = cyl(0.04, 0.04, 0.05, std(0x111111, 0.5), 1.08, 0.04, -0.45 + dz, g); b.rotation.z = Math.PI / 2; const h = cyl(0.012, 0.012, 0.16, std(0x888888, 0.3, 0.8), 1.0, 0.04, -0.45 + dz, g); h.rotation.z = Math.PI / 2; }
  { const m = cyl(0.06, 0.06, 0.6, std(0x3a7a6a, 0.9), 0.0, 0.06, -1.15, g); m.rotation.z = Math.PI / 2; }
  box(0.28, 0.36, 0.16, std(0x2a2a2e, 0.9), 0.55, 0.18, -0.6, g); box(0.2, 0.14, 0.03, std(0xb83a3a, 0.9), 0.55, 0.14, -0.51, g);
  cyl(0.025, 0.025, 0.16, std(0x2bb0ff, 0.2, 0.3, { transparent: true, opacity: 0.85 }), 0.82, 0.82, -1.05, g);
  box(0.3, 0.015, 0.2, std(0x9a9ca0, 0.4, 0.6), 1.12, 0.75, -0.95, g); box(0.24, 0.01, 0.16, std(0xf3efe4, 0.9), 1.3, 0.745, -0.85, g);
  // rug pattern
  const rugT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8c3b3b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b48a'; c.lineWidth = 6; for (let r = 30; r < 128; r += 26) { c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } });
  const rug2 = new THREE.Mesh(new THREE.CircleGeometry(0.7, 40), std(0xffffff, 1, 0, { map: rugT })); rug2.rotation.x = -Math.PI / 2; rug2.position.set(0.3, 0.006, 0.2); rug2.receiveShadow = true; g.add(rug2);
  var ALARM_DIGITS = alarmD;
}
// ---- upper room (YOU) details ----
const gameTex = canvasTex(512, 288, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a0f4a'); gr.addColorStop(1, '#ff4d8a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = '#0d0820'; for (let i = 0; i < 9; i++) { const bh = 40 + Math.random() * 120; c.fillRect(i * 60, h - bh, 50, bh); } c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(380, 90, 34, 0, 7); c.fill();
  c.fillStyle = '#39ff7a'; c.fillRect(20, 20, 160, 14); c.fillStyle = '#ff3d3d'; c.fillRect(20, 40, 110, 14); c.fillStyle = '#fff'; c.font = '800 28px sans-serif'; c.fillText('RANKED', 380, 30); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(246, 144); c.lineTo(266, 144); c.moveTo(256, 134); c.lineTo(256, 154); c.stroke(); });
monM.map = gameTex; monM.needsUpdate = true;
const chatTex = canvasTex(160, 288, (c, w, h) => { c.fillStyle = '#121218'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { c.fillStyle = ['#8a5cff', '#2ad4ff', '#ff3df0', '#aaa'][i % 4]; c.fillRect(10, 14 + i * 22, 30 + Math.random() * 100, 10); } });
const mon2M = new THREE.MeshBasicMaterial({ map: chatTex, color: 0x111111 });
{ const g = house, Y = Y0;
  box(0.3, 0.42, 0.03, std(0x0b0b0b, 0.4), -0.56, Y + 1.04, -1.12, g).rotation.y = -0.35; const m2 = plane(0.27, 0.38, mon2M, -0.555, Y + 1.04, -1.1, g, -0.35);
  box(0.42, 0.02, 0.14, std(0x111114, 0.4), -1.05, Y + 0.75, -0.92, g); const rgbKb = box(0.4, 0.004, 0.12, new THREE.MeshBasicMaterial({ color: 0x8a5cff }), -1.05, Y + 0.762, -0.92, g);
  box(0.72, 0.004, 0.3, std(0x1a1a22, 0.9), -1.0, Y + 0.742, -0.92, g); sph(0.03, std(0x111111, 0.3), -0.72, Y + 0.76, -0.9, g, 1, 0.6, 1.5);
  { const hs = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 20, Math.PI), std(0x111111, 0.4)); hs.position.set(-1.45, Y + 0.84, -1.0); hs.rotation.y = 0.3; g.add(hs); sph(0.035, std(0xb2142c, 0.5), -1.53, Y + 0.78, -1.02, g, 1, 1, 0.6); sph(0.035, std(0xb2142c, 0.5), -1.37, Y + 0.78, -0.98, g, 1, 1, 0.6); }
  for (const x of [-1.5, -0.62]) box(0.09, 0.16, 0.09, std(0x151515, 0.4), x, Y + 0.82, -1.15, g);
  const canC = [0x2bd46a, 0xb8202c, 0x2a7bff]; let k = 0; for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) cyl(0.028, 0.028, 0.1, std(canC[(k++) % 3], 0.3, 0.6), -1.42 + i * 0.06 + r * 0.03, Y + 0.79 + r * 0.1, -0.78, g);
  box(1.1, 0.012, 0.012, new THREE.MeshBasicMaterial({ color: 0x2ad4ff }), -1.05, Y + 0.69, -0.75, g);
  // shelf with figurines on left wall-ish above desk
  box(0.7, 0.03, 0.16, std(0x15151a, 0.5), -1.05, Y + 1.72, RZ0 + 0.1, g); [0xff3df0, 0x2ad4ff, 0xffc02a, 0x39ff7a].forEach((c, i) => { sph(0.035, std(c, 0.4), -1.3 + i * 0.16, Y + 1.83, RZ0 + 0.1, g); box(0.05, 0.08, 0.04, std(c, 0.5), -1.3 + i * 0.16, Y + 1.775, RZ0 + 0.1, g); });
  // posters with art
  const posterArt = (bg, fg, label) => texMat(160, 220, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w - 30, 150); c.lineTo(30, 150); c.fill(); c.fillStyle = '#fff'; c.font = '900 28px sans-serif'; c.textAlign = 'center'; c.fillText(label, w / 2, 195); }, { emissive: 0x222222 });
  [[-1.3, '#3a0a2a', '#ff2a8a', 'GG'], [-0.55, '#0a2a3a', '#2ad4ff', 'LVL 99'], [0.15, '#3a2a0a', '#ffc02a', 'GAME ON']].forEach(([x, bg, fg, l], i) => { const p = plane(0.38, 0.52, posterArt(bg, fg, l), x, Y + 1.5, RZ0 + 0.065, g); p.rotation.z = (rnd(x * 9) - 0.5) * 0.12; });
  // beanbag, laundry basket, trash bin, pizza stack, chips, controller on bed, socks
  sph(0.32, std(0x6a2a9a, 0.95), 1.15, Y + 0.2, 0.75, g, 1.1, 0.6, 1.0);
  cyl(0.17, 0.14, 0.32, std(0xd8d2c8, 0.9), 1.5, Y + 0.16, 0.1, g); for (let i = 0; i < 4; i++) sph(0.1, std([0x3a4c6a, 0x6a3a3a, 0x2e2e2e, 0xe0e0e0][i], 1), 1.45 + rnd(i) * 0.1, Y + 0.36 + i * 0.03, 0.05 + rnd(i + 2) * 0.1, g, 1.3, 0.5, 1);
  cyl(0.11, 0.09, 0.26, std(0x2a2a2e, 0.6, 0.3), -0.2, Y + 0.13, 0.3, g); for (let i = 0; i < 3; i++) { const c = cyl(0.028, 0.028, 0.1, std(canC[i], 0.3, 0.6), -0.22 + i * 0.03, Y + 0.28, 0.3, g); c.rotation.z = 0.6 * i; }
  for (let i = 0; i < 4; i++) { const b = box(0.38, 0.04, 0.38, std(0x8a6b48, 0.9), 0.45, Y + 0.02 + i * 0.042, 0.6, g); b.rotation.y = (rnd(i) - 0.5) * 0.4; }
  [[0.7, 0.2, 0xffd02a], [-0.5, 0.75, 0xff4d2a]].forEach(([x, z, c]) => { const b = box(0.16, 0.03, 0.22, std(c, 0.6, 0.2), x, Y + 0.015, z, g); b.rotation.y = 0.7; });
  { const pad = sph(0.07, std(0x1a1a1a, 0.4), 0.55, Y + 0.49, -0.75, g, 1.4, 0.4, 0.8); }
  [[0.05, 0.75], [-0.85, 0.5]].forEach(([x, z]) => box(0.07, 0.02, 0.14, std(0xeeeeee, 1), x, Y + 0.01, z, g));
  box(0.02, 0.012, RZ1 - RZ0 - 0.5, std(0x111111), -1.6, Y + 0.01, -0.2, g);
  var RGB_KB = rgbKb, MON2 = mon2M;
}
// ---- lecture hall details ----
{ const g = hall;
  // ceiling tile grid
  plane(7, 7.2, texMat(512, 512, (c, w, h) => { c.fillStyle = '#d9dbe0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a4a8b0'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }), 0, 4.8, 0.2, g, 0, Math.PI / 2);
  // projector + rolled screen + speakers
  box(0.04, 0.6, 0.04, std(0x222222), 0, 4.5, -0.5, g); box(0.4, 0.14, 0.32, std(0xe6e6e6, 0.5), 0, 4.15, -0.5, g); cyl(0.05, 0.05, 0.03, std(0x111111, 0.2), 0, 4.15, -0.67, g).rotation.x = Math.PI / 2;
  cyl(0.07, 0.07, 4.6, std(0xf2f2f2, 0.6), 0, 2.75, -3.15, g).rotation.z = Math.PI / 2;
  for (const x of [-3.1, 3.1]) box(0.25, 0.4, 0.22, std(0x1a1a1a, 0.6), x, 3.3, -3.1, g);
  // wall clock (front wall)
  { const c = cyl(0.25, 0.25, 0.05, std(0xf6f6f6, 0.5), 2.7, 3.0, -3.22, g, 32); c.rotation.x = Math.PI / 2; box(0.02, 0.17, 0.01, std(0x111111), 2.7, 3.07, -3.18, g); box(0.13, 0.02, 0.01, std(0x111111), 2.75, 3.0, -3.18, g); }
  // posters on left wall
  plane(1.1, 0.75, texMat(330, 225, (c, w, h) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h); const cols = ['#ff8a8a', '#ffd38a', '#8ad0ff', '#a8ff9a', '#d7a8ff']; for (let r = 0; r < 7; r++) for (let q = 0; q < 18; q++) { if (r === 0 && q > 0 && q < 17) continue; if (r < 3 && q > 1 && q < 12) continue; c.fillStyle = cols[(q + r) % 5]; c.fillRect(6 + q * 17.6, 30 + r * 26, 16, 24); } c.fillStyle = '#222'; c.font = '700 16px sans-serif'; c.fillText('PERIODIC TABLE', 8, 20); }), -3.33, 2.2, -1.3, g, Math.PI / 2);
  plane(0.7, 0.95, texMat(210, 285, (c, w, h) => { c.fillStyle = '#1f4fb5'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 34px sans-serif'; c.textAlign = 'center'; c.fillText('READ.', w / 2, 90); c.fillText('LEARN.', w / 2, 140); c.fillStyle = '#ffd02a'; c.fillText('GROW.', w / 2, 190); }), -3.33, 2.5, 1.0, g, Math.PI / 2);
  // door + exit sign
  box(0.06, 2.2, 1.0, std(0x6b4b33, 0.6), -3.33, 1.1, -2.5, g); box(0.02, 0.05, 0.12, std(0xd0d0d0, 0.3, 0.8), -3.29, 1.05, -2.15, g);
  box(0.04, 0.18, 0.44, new THREE.MeshBasicMaterial({ color: 0x18c060 }), -3.32, 2.5, -2.5, g);
  // radiators under windows
  for (const z of [-2.2, -0.6, 1.0, 2.6]) for (let i = 0; i < 8; i++) box(0.08, 0.55, 0.05, std(0xeaeaea, 0.5, 0.2), 3.3, 0.5, z - 0.3 + i * 0.085, g);
  // trees outside
  const tM = new THREE.MeshBasicMaterial({ color: 0x3f6b3a, fog: false }), tM2 = new THREE.MeshBasicMaterial({ color: 0x2f5530, fog: false });
  for (let i = 0; i < 6; i++) sph(0.9 + rnd(i) * 0.5, i % 2 ? tM : tM2, 5.5 + rnd(i + 3) * 2, 2.2 + rnd(i + 5) * 1.2, -3 + i * 1.4, g, 0.4, 1, 1);
  // teacher desk with laptop, mug, papers, globe
  box(1.5, 0.75, 0.65, std(0x4a3a2e, 0.7), -2.2, 0.375, -2.55, g); box(0.34, 0.02, 0.24, std(0x9a9ca0, 0.4, 0.6), -2.4, 0.76, -2.55, g);
  { const s = box(0.34, 0.22, 0.01, std(0x9a9ca0, 0.4, 0.6), -2.4, 0.88, -2.66, g); s.rotation.x = -0.25; }
  cyl(0.04, 0.035, 0.09, std(0xff2a3d, 0.5), -1.9, 0.8, -2.45, g); box(0.22, 0.03, 0.3, std(0xf3efe4, 0.9), -1.7, 0.765, -2.55, g);
  sph(0.13, std(0x2f6fb5, 0.6), -2.85, 0.98, -2.55, g); cyl(0.02, 0.06, 0.12, std(0x333333, 0.5), -2.85, 0.81, -2.55, g);
  // student desk items + backpacks
  const deskItem = (tier, xi, kind, i) => { const p = hallPaper(tier, xi); const x = p.x - HX, y = p.y - 0.005, z = p.z;
    if (kind === 0) { box(0.3, 0.015, 0.21, std(0x8c8f96, 0.4, 0.6), x + 0.32, y + 0.01, z, g); const s = box(0.3, 0.2, 0.01, std(0x2a2c30, 0.4, 0.6), x + 0.32, y + 0.11, z - 0.1, g); s.rotation.x = -0.2; plane(0.27, 0.17, new THREE.MeshBasicMaterial({ color: 0x9ec4ff }), x + 0.32, y + 0.11, z - 0.093, g).rotation.x = -0.2; }
    else if (kind === 1) { cyl(0.03, 0.03, 0.2, std([0x2bb0ff, 0xff7a2b, 0x39c07a][i % 3], 0.3, 0.2), x + 0.33, y + 0.1, z, g); }
    else { box(0.18, 0.05, 0.07, std([0x6a3d7a, 0x2f5d8a, 0xb33a3a][i % 3], 0.7), x - 0.3, y + 0.025, z + 0.05, g); }
    const bp = box(0.26, 0.32, 0.14, std([0x2a2a2e, 0x3a4c6a, 0x6a3a3a, 0x2e4a3a][i % 4], 0.9), x + 0.3 * (i % 2 ? 1 : -1), TIERS[tier].h + 0.16, TIERS[tier].zc + 0.32 + 0.05, g); bp.rotation.y = rnd(i) - 0.5; };
  MATE_SEATS.forEach(([ti, xi], i) => deskItem(ti, xi, i % 3, i)); deskItem(...HIM_SEAT, 2, 7); deskItem(...YOU_SEAT, 1, 8);
  // calculators + pencils at HIM/YOU
  for (const s of [HIM_SEAT, YOU_SEAT]) { const p = hallPaper(...s); box(0.08, 0.012, 0.12, std(0x222428, 0.5), p.x - HX - 0.3, p.y, p.z - 0.05, g); const pc = cyl(0.006, 0.006, 0.15, std(0xffc02a, 0.5), p.x - HX + 0.22, p.y + 0.005, p.z + 0.02, g); pc.rotation.z = Math.PI / 2; pc.rotation.y = 0.4; }
  // trash bin
  cyl(0.15, 0.13, 0.36, std(0x2a5ab8, 0.6), -2.9, 0.18, -1.6, g);
}

// ================= poses =================
const WRITE = (t, sp = 16) => ({ ...DESK_T, head: 0.38, aR: [0.78, 0.12, 0.95 + 0.14 * Math.sin(t * sp), 0], aL: [0.62, 0.2, 1.15, 0] });
const DESK_PHONE = { lean: 0.32, head: 0.62, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [0.45, 0.15, 1.35, 0], aR: [0.45, 0.15, 1.35, 0] };
const HAND_UP = { ...DESK_T, lean: 0.0, head: -0.12, aR: [2.6, 0.9, 0.1, 0], aL: [2.6, 0.9, 0.1, 0] };
const HEAD_DOWN = { ...DESK_T, lean: 0.75, head: 0.5, aL: [1.2, 0.5, 2.0, 0], aR: [1.2, 0.5, 2.0, 0] };
const HEAD_HAND = { ...DESK_T, lean: 0.34, head: 0.3, headSide: 0.25, aR: [0.95, 0.3, 2.45, 0], aL: [0.62, 0.2, 1.15, 0] };
const PC = t => ({ ...DESK_T, lean: 0.22, head: 0.0, aL: [0.8, 0.2, 0.9 + 0.08 * Math.sin(t * 21), 0], aR: [0.75, 0.05, 0.85 + 0.1 * Math.sin(t * 9) * Math.sin(t * 2.3), 0] });
const PAPER_UP = { ...STAND, lean: -0.04, head: -0.15, aR: [0.4, 2.45, 0, 0.3] };
const HANG = { lean: 0, head: 0.05, L: [0.25, -0.7, 0.05], R: [0.15, -0.55, 0.05], aL: [0, 2.8, 0, 0], aR: [0, 2.8, 0, 0] };
const PULLTOP = { lean: 0, head: -0.15, L: [0.35, -0.8, 0.05], R: [0.25, -0.7, 0.05], aL: [0, 1.25, 0, 1.85], aR: [0, 1.25, 0, 1.85] };
const ROPE = ph => { const hop = Math.abs(Math.sin(ph)); return { lean: 0.04, head: -0.05, py: 0, L: [0.12, -0.3 * (1 - hop), 0.05], R: [0.12, -0.3 * (1 - hop), 0.05], aL: [0.35 + 0.15 * Math.sin(ph * 2), 0.35, 0.9, 0], aR: [0.35 + 0.15 * Math.sin(ph * 2), 0.35, 0.9, 0] }; };
function placeMates(t, mode = 'write') { mates.forEach((m, i) => { resetChar(m); m.grey = 0.35; const [ti, xi] = MATE_SEATS[i]; sitHall(m, mode === 'write' ? WRITE(t + i * 1.3, 10 + i * 2) : breathe(DESK_T, t + i), ti, xi); }); }

// ================= timeline =================
const T_DROP = 5, T_EXAM = 19, T_GRADE = 21.4, T_FULL = 23, T_NIGHT2 = 26.8, MONT = 16, SEG = 0.6;
const pad2 = n => String(n).padStart(2, '0');
function dayAt(t) { if (t < MONT) return 1; if (t < T_EXAM) return Math.round(1 + 59 * Math.pow(prog(t, MONT + 0.1, T_EXAM - 0.25), 1.3)); return 60; }
const hm = m => { m = Math.floor(m); return pad2(Math.floor(m / 60) % 24) + ':' + pad2(m % 60); };
function clockAt(t) {
  if (t < T_DROP) return hm(390 + 9 * (t >= 1.5) + 9 * (t >= 3.2) + 9 * (t >= 4.6)); if (t < 9) return hm(lerp(540, 700, prog(t, 5, 9)));
  if (t < 13) return hm(lerp(900, 1110, prog(t, 9, 13))); if (t < MONT) return hm(lerp(1350, 1600, prog(t, 13, 16))); if (t >= T_NIGHT2) return hm(lerp(1350, 1365, prog(t, T_NIGHT2, 30))); return null;
}
const ringU = t => t < 1.4 || (t >= 2.0 && t < 3.1) || (t >= 3.7 && t < 4.5);
function resetChar(ch) { ch.phoneOn = false; ch.book = false; ch.dumb = false; ch.inBed = false; ch.pad = false; ch.paperUp = false; ch.sweat = false; ch.rope = null; ch.bedB = null; ch.tag = null; ch.tagLift = 0; ch.grey = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.position.set(0, 0, 0); }
function lieBed(ch, pose, B) { applyPose(ch, pose); orient(ch, [0, 1, 0], B.up); pelvisAt(ch, B.pel); ch.inBed = true; ch.bedB = B; }
function sitAt(ch, pose, pel, fwd = [0, 0, -1]) { applyPose(ch, pose); orient(ch, fwd); pelvisAt(ch, pel); }
function pullup(ch, t, rate = 1.1) { const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); applyPose(ch, mixPose(HANG, PULLTOP, c)); orient(ch, [0, 0, 1]); ch.root.position.set(0.45, 0, -0.98); ch.root.updateMatrixWorld(true);
  ch.arms.R.hand.getWorldPosition(tmp); const hy = tmp.y; ch.arms.L.hand.getWorldPosition(tmp); ch.root.position.y += barY + 0.02 - (hy + tmp.y) / 2; return c; }
const PEL_DESK_L = [1.15, 0.57, -0.32], PEL_PC = [-1.05, Y0 + 0.58, -0.32];
const CAM_HOUSE = t => ({ cp: [0.35 + 0.12 * Math.sin(t * 0.2), 2.35, 9.3 - 0.05 * t], look: [0, 2.25, -0.1], fov: 41 });
const CAM_UP = t => ({ cp: [0.4 + 0.1 * Math.sin(t * 0.3), Y0 + 1.25, 3.7], look: [-0.1, Y0 + 0.75, -0.5], fov: 44 });
const CAM_LOW = t => ({ cp: [0.4 + 0.1 * Math.sin(t * 0.3), 1.25, 3.7], look: [0.1, 0.8, -0.5], fov: 44 });
const CAM_HALL = t => ({ cp: [HX + 1.0 + 0.03 * Math.sin(t * 0.4), 1.7, -3.0], look: [HX + 1.25, 1.55, 1.8], fov: 48 });
const L_NIGHT = { sun: 0, fill: 0.5, sky: 0x0b1530, lamp: 0 }, L_DAWN = { sun: 7, fill: 1.6, sky: 0xffa86a, lamp: 0 }, L_DAY = { sun: 6, fill: 2.2, sky: 0xcfe2ff, lamp: 0 }, L_EVE = { sun: 0, fill: 1.0, sky: 0x2a1c3a, lamp: 1.5 };
const U_DARK = { fill: 0.25, led: 1.2, mon: 0, lamp: 0, blind: 0 }, U_DAY = { fill: 0.9, led: 1.2, mon: 0, lamp: 0, blind: 0.6 }, U_GAME = { fill: 0.35, led: 1.6, mon: 2.2, lamp: 0, blind: 0 };
const mixL = (a, b, f) => { const r = {}; for (const k in a) r[k] = k === 'sky' ? (f < 0.5 ? a[k] : b[k]) : lerp(a[k], b[k], f); return r; };

function camOn(ch) { ch.root.updateMatrixWorld(true); ch.pelvis.getWorldPosition(tmp); return { cp: [tmp.x + 0.35, tmp.y + 0.55, tmp.z + 2.7], look: [tmp.x, tmp.y + 0.2, tmp.z - 0.2], fov: 44 }; }
function houseScene(t) {
  resetChar(you); resetChar(him); you.tag = 'YOU'; you.tagCol = '#ffffff'; him.tag = 'HIM'; him.tagCol = '#ff2a3d';
  let low = L_NIGHT, up = U_DARK, cam = CAM_HOUSE(t), caps = [], phone = false, ring = false;
  if (t < T_DROP) {
    low = mixL(L_NIGHT, L_DAWN, ease(prog(t, 1.4, 2.4))); up = U_DARK; ring = ringU(t);
    const reach = Math.max(...[1.35, 3.05, 4.45].map(c => Math.max(0, 1 - Math.abs(t - c) / 0.3)));
    lieBed(you, mixPose(breathe(LIE, t, 0.5), LIE_REACH, ease(reach)), BED_U);
    if (t < 0.5) lieBed(him, breathe(LIE, t, 0.5), BED_L);
    else if (t < 1.1) { const f = ease(prog(t, 0.5, 1.05)); applyPose(him, mixPose(LIE, SIT_UP, f)); const a = f * Math.PI / 2; orient(him, [Math.sin(a), Math.cos(a), 0], [-Math.cos(a), Math.sin(a), 0]); pelvisAt(him, [lerp(-0.92, -0.85, f), 0.6, -0.85]); him.inBed = f < 0.45; him.bedB = BED_L; }
    else if (t < 1.6) { const f = ease(prog(t, 1.1, 1.55)); applyPose(him, mixPose(SIT_UP, SIT, f)); const a = f * Math.PI / 2; orient(him, [Math.cos(a), 0, Math.sin(a)]); pelvisAt(him, [-0.85 + 0.1 * f, 0.6, lerp(-0.85, -0.5, f)]); }
    else if (t < 2.25) { const f = ease(prog(t, 1.6, 2.2)); applyPose(him, f < 0.4 ? mixPose(SIT, STAND, f / 0.4) : gaitPose(t * 10, false)); standAt(him, lerp3([-0.75, 0, -0.35], [0.45, 0, -0.75], ease(prog(t, 1.75, 2.2))), [1, 0, -0.2]); }
    else { const c = pullup(him, t - 2.25, 0.85); }
    caps = [{ who: 'YOU', s: t < 1.5 ? 'ALARM' : `SNOOZE ×${(t >= 1.5) + (t >= 3.2) + (t >= 4.6)}`, pop: Math.max(pulse(t, 1.5, 0.25), pulse(t, 3.2, 0.25), pulse(t, 4.6, 0.25)) },
      { who: 'HIM', s: t < 2.25 ? (t < 0.6 ? 'ALARM' : 'UP AT 6:30') : `PULL-UPS ×${Math.min(12, 1 + Math.floor((t - 2.25) / 0.85 * 1.6))}` }];
  } else if (t < T_EXAM && t >= 9) {
    if (t < 13) {
      low = mixL(L_DAY, L_EVE, prog(t, 10.5, 13)); up = U_GAME;
      sitAt(you, PC(t), PEL_PC); 
      if (t < 11) { sitAt(him, WRITE(t), PEL_DESK_L); him.book = true; low = { ...low, lamp: 1.4 }; }
      else { const ph = (t - 11) * 2 * Math.PI * 1.8; applyPose(him, ROPE(ph)); standAt(him, [0.3, 0.06 * Math.abs(Math.sin(ph)), 0.15], [0, 0, 1]); him.rope = ph; }
      const g = Math.min(6, 1 + Math.floor(prog(t, 9.2, 12.8) * 6));
      caps = [{ who: 'YOU', s: `RANKED GAMES ×${g}` }, { who: 'HIM', s: t < 11 ? 'HOMEWORK' : 'JUMP ROPE 10 MIN', pop: pulse(t, 11, 0.25) }];
    } else if (t < MONT) {
      low = L_NIGHT; low = { ...low, fill: 0.15 }; up = { ...U_GAME, fill: 0.1, led: 1.0 };
      sitAt(you, PC(t), PEL_PC); lieBed(him, breathe(LIE, t, 0.4), BED_L);
      caps = [{ who: 'YOU', s: 'STILL ONLINE' }, { who: 'HIM', s: 'ASLEEP SINCE 22:30' }];
    } else {
      const seg = Math.floor((t - MONT) / SEG), lt = (t - MONT) % SEG; const k = seg % 5;
      low = [L_DAWN, L_EVE, L_DAY, L_NIGHT, L_DAWN][k]; up = [U_GAME, U_GAME, U_DARK, U_GAME, U_DARK][k];
      const youA = ['pc', 'bed', 'pc', 'pc', 'bed'][k], himA = ['pull', 'desk', 'rope', 'desk', 'pull'][k];
      if (youA === 'pc') sitAt(you, PC(t), PEL_PC); else { lieBed(you, LIE_PHONE, BED_U); you.phoneOn = true; }
      if (himA === 'pull') pullup(him, t, 0.7); else if (himA === 'desk') { sitAt(him, WRITE(t), PEL_DESK_L); him.book = true; low = { ...low, lamp: 1.4 }; } else { const ph = t * 2 * Math.PI * 1.8; applyPose(him, ROPE(ph)); standAt(him, [0.3, 0.06 * Math.abs(Math.sin(ph)), 0.15], [0, 0, 1]); him.rope = ph; }
      cam = k === 4 ? CAM_HOUSE(t) : camOn(k % 2 ? him : you); cam = { ...cam, cp: [cam.cp[0] - lt * 0.2, cam.cp[1], cam.cp[2] - lt * 0.3] };
      caps = [{ who: 'YOU', s: '"I\'LL START TOMORROW"' }, { who: 'HIM', s: `DAY ${dayAt(t)} · NO MISSED DAYS` }];
    }
  } else { // T_NIGHT2..30: same night, YOU switches the PC off
    const off = ease(prog(t, 27.4, 27.8)); low = { ...L_NIGHT, lamp: 1.4, fill: 0.3 }; up = { fill: 0.15, led: 1.0 * (1 - off), mon: 2.2 * (1 - off), lamp: 1.2 * off, blind: 0 };
    sitAt(him, WRITE(t), PEL_DESK_L); him.book = true;
    sitAt(you, off < 1 ? mixPose(PC(t), WRITE(t), ease(prog(t, 27.6, 28.2))) : WRITE(t), PEL_PC); you.book = t > 27.9;
    you.glowRed = prog(t, 28.0, 28.8);
    cam = { cp: lerp3([0.35, 2.35, 9.0], [-0.2, Y0 + 1.1, 4.6], ease(prog(t, T_NIGHT2, 30))), look: lerp3([0, 2.25, -0.1], [-0.55, Y0 + 0.95, -0.6], ease(prog(t, T_NIGHT2, 30))), fov: 41 };
    caps = [];
  }
  houseLights(t, low, up);
  return { set: 'house', cam, chars: [you, him], caps, ring, bg: low.sky === 0xcfe2ff ? 0x6f86a8 : low.sky === 0xffa86a ? 0x4a3040 : 0x07080c };
}
function hallScene(t) {
  resetChar(you); resetChar(him); placeMates(t); you.tag = 'YOU'; you.tagCol = '#ffffff'; him.tag = 'HIM'; him.tagCol = '#ff2a3d';
  let cam = CAM_HALL(t), caps = [], exam = false, papers = [], cards = null;
  if (t < 9) {
    sitHall(you, breathe(DESK_PHONE, t, 0.4), ...YOU_SEAT); you.phoneOn = true;
    const hu = ease(prog(t, 7.0, 7.3)) * (1 - ease(prog(t, 8.1, 8.4))); sitHall(him, mixPose(WRITE(t), HAND_UP, hu), ...HIM_SEAT);
    cam = { cp: [HX + 1.0 + 0.15 * prog(t, 5, 9), 1.7, -3.0 + 0.3 * prog(t, 5, 9)], look: [HX + 1.25, 1.55, 1.8], fov: 48 };
    papers = [{ s: HIM_SEAT, lines: prog(t, 5, 9) }, { s: YOU_SEAT, lines: 0 }];
    caps = [{ who: 'YOU', s: 'PHONE UNDER THE DESK' }, { who: 'HIM', s: t < 7 ? 'TAKES NOTES' : 'ASKS QUESTIONS', pop: pulse(t, 7, 0.25) }];
  } else if (t < T_FULL) {
    exam = true; placeMates(t, 'write'); sitHall(you, breathe(HEAD_HAND, t, 0.8), ...YOU_SEAT); you.sweat = true; sitHall(him, WRITE(t, 22), ...HIM_SEAT);
    papers = [{ s: HIM_SEAT, lines: 0.2 + 0.8 * prog(t, 19, 21) }, { s: YOU_SEAT, lines: 0.08 }];
    if (t < 20.2) { const p = hallPaper(...YOU_SEAT); cam = { cp: [p.x - 0.6, p.y + 1.1, p.z - 1.9 + 0.2 * (t - 19)], look: [p.x, p.y + 0.25, p.z + 0.4], fov: 46 }; caps = [{ who: 'YOU', s: 'BLANK PAGE' }]; }
    else if (t < T_GRADE) { const p = hallPaper(...HIM_SEAT); cam = { cp: [p.x + 0.6, p.y + 0.95, p.z - 1.45 + 0.15 * (t - 20.2)], look: [p.x, p.y + 0.2, p.z + 0.4], fov: 46 }; caps = [{ who: 'HIM', s: 'KNOWS EVERY ANSWER' }]; }
    else { cam = CAM_HALL(t); cards = prog(t, T_GRADE, T_GRADE + 0.25); caps = []; }
  } else { // 23 - T_NIGHT2: results day
    sitHall(you, breathe(mixPose(HEAD_HAND, HEAD_DOWN, ease(prog(t, 23.6, 24.4))), t, 0.6), ...YOU_SEAT);
    const up = ease(prog(t, 23.1, 23.6)); applyPose(him, breathe(mixPose(STAND, PAPER_UP, up), t)); const sp = hallSeat(...HIM_SEAT); standAt(him, [sp[0] - 0.1, TIERS[HIM_SEAT[0]].h, sp[2] - 0.05], [0.1, 0, 1]); him.paperUp = up > 0.3;
    cam = { cp: lerp3([HX + 1.2, 1.6, -3.0], [HX + 1.0, 1.75, -2.4], ease(prog(t, 23, T_NIGHT2))), look: [HX + 1.08, 1.8, 1.8], fov: 56 };
    papers = [{ s: YOU_SEAT, lines: 0.08, grade: 'F' }];
  }
  wb.material.map = exam ? wbExam : wbTex;
  return { set: 'hall', cam, chars: [you, him, ...mates], caps, papers, cards, bg: 0x1a1c20 };
}
function sceneAt(t) { return (t < T_DROP || (t >= 9 && t < T_EXAM) || t >= T_NIGHT2) ? houseScene(t) : hallScene(t); }
// ================= 2D stickmen =================
let HH = H, OFFY = 0; const _v = new THREE.Vector3(), _f = new THREE.Vector3();
function scrW(x, y, z) { _v.set(x, y, z); const w = _v.clone(); _v.project(camera); return { x: (_v.x + 1) / 2 * W, y: OFFY + (1 - _v.y) / 2 * HH, z: _v.z, w }; }
function scr(obj, x = 0, y = 0, z = 0) { _v.set(x, y, z); obj.localToWorld(_v); return scrW(_v.x, _v.y, _v.z); }
function mixHex(a, b, t) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; }
const DARK = '#0a0c10';
const poly = pts => { octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]); octx.closePath(); };
function drawBlanket(B) { if (!B) return;
  const { x0, x1, z0, z1, y, yb } = B; const top = [scrW(x0, y, z0), scrW(x1, y, z0), scrW(x1, y, z1), scrW(x0, y, z1)], front = [scrW(x0, y, z1), scrW(x1, y, z1), scrW(x1, yb, z1), scrW(x0, yb, z1)];
  const sx = B.up[0] > 0 ? x0 : x1; const side = [scrW(sx, y, z0), scrW(sx, yb, z0), scrW(sx, yb, z1), scrW(sx, y, z1)];
  octx.save(); octx.lineJoin = 'round'; [[side, B.col[2]], [front, B.col[1]], [top, B.col[0]]].forEach(([q, c]) => { poly(q.map(p => [p.x, p.y])); octx.fillStyle = c; octx.fill(); octx.strokeStyle = DARK; octx.lineWidth = 4; octx.stroke(); }); octx.restore(); }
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
    const gr0 = ch.glowRed || 0; const glow = ch.mate ? 'rgba(0,0,0,0)' : (ch.red || gr0 > 0.5) ? `rgba(255,70,80,${ch.red ? 0.5 : 0.5 * gr0})` : 'rgba(255,255,255,0.28)';
    octx.shadowColor = glow; octx.shadowBlur = 0.3 * k; octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2;
    for (const sh of shapes) if (sh.pts) { poly(sh.pts); octx.fill(); octx.stroke(); }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)';
    for (const sh of shapes) {
      if (sh.line) { octx.beginPath(); octx.moveTo(...sh.line[0]); octx.quadraticCurveTo(...sh.line[1], ...sh.line[2]); octx.strokeStyle = 'rgba(10,12,16,0.35)'; octx.lineWidth = sh.w; octx.stroke(); continue; }
      poly(sh.pts); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill();
    }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill();
    if (ch.inBed) drawBlanket(ch.bedB);
    // held props
    const hm = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 };
    if (ch.phoneOn) { const hp = ch.inBed ? hm : P.hR; octx.save(); octx.translate(hp.x, hp.y - 0.02 * k); octx.fillStyle = DARK; octx.beginPath(); octx.roundRect(-0.04 * k, -0.065 * k, 0.08 * k, 0.13 * k, 0.014 * k); octx.fill(); octx.fillStyle = '#a9ccff'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 0.25 * k; octx.fillRect(-0.028 * k, -0.052 * k, 0.056 * k, 0.104 * k); octx.restore();
      octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createRadialGradient(P.head.x, P.head.y, 0, P.head.x, P.head.y, rHead * 2.2); gr.addColorStop(0, 'rgba(90,140,255,0.35)'); gr.addColorStop(1, 'rgba(90,140,255,0)'); octx.fillStyle = gr; octx.fillRect(P.head.x - rHead * 2.2, P.head.y - rHead * 2.2, rHead * 4.4, rHead * 4.4); octx.restore(); }
    if (ch.book) { octx.save(); octx.translate(hm.x, hm.y - 0.03 * k); octx.rotate(-0.15); octx.fillStyle = DARK; octx.fillRect(-0.13 * k - ol, -0.09 * k - ol, 0.26 * k + 2 * ol, 0.18 * k + 2 * ol); octx.fillStyle = '#c0392b'; octx.fillRect(-0.13 * k, -0.09 * k, 0.13 * k, 0.18 * k); octx.fillStyle = '#e74c3c'; octx.fillRect(0, -0.09 * k, 0.13 * k, 0.18 * k); octx.fillStyle = '#f3ead8'; octx.fillRect(-0.11 * k, -0.075 * k, 0.1 * k, 0.15 * k); octx.fillRect(0.01 * k, -0.075 * k, 0.1 * k, 0.15 * k); octx.restore(); }
    if (ch.dumb) for (const s of ['L', 'R']) { const h = P['h' + s]; octx.save(); octx.translate(h.x, h.y); octx.fillStyle = DARK; octx.fillRect(-0.13 * k, -0.018 * k, 0.26 * k, 0.036 * k); octx.beginPath(); octx.roundRect(-0.16 * k, -0.075 * k, 0.07 * k, 0.15 * k, 0.015 * k); octx.roundRect(0.09 * k, -0.075 * k, 0.07 * k, 0.15 * k, 0.015 * k); octx.fill(); octx.restore(); }
    if (ch.pad) { octx.save(); octx.translate(hm.x, hm.y - 0.02 * k); octx.rotate(-0.1); octx.fillStyle = DARK; octx.beginPath(); octx.roundRect(-0.1 * k, -0.05 * k, 0.2 * k, 0.1 * k, 0.018 * k); octx.fill(); octx.fillStyle = '#c4a8ff'; octx.shadowColor = '#a98cff'; octx.shadowBlur = 0.3 * k; octx.fillRect(-0.085 * k, -0.036 * k, 0.17 * k, 0.072 * k); octx.restore();
      octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createRadialGradient(P.head.x, P.head.y, 0, P.head.x, P.head.y, rHead * 2.4); const fl = 0.3 + 0.12 * Math.sin(t * 23) * Math.sin(t * 7); gr.addColorStop(0, `rgba(150,110,255,${fl})`); gr.addColorStop(1, 'rgba(150,110,255,0)'); octx.fillStyle = gr; octx.fillRect(P.head.x - rHead * 2.4, P.head.y - rHead * 2.4, rHead * 4.8, rHead * 4.8); octx.restore(); }
    if (ch.paperUp) { const h = P.hR; octx.save(); octx.translate(h.x, h.y - 0.17 * k); octx.rotate(0.08 * Math.sin(t * 3)); octx.fillStyle = DARK; octx.fillRect(-0.13 * k - ol, -0.17 * k - ol, 0.26 * k + 2 * ol, 0.34 * k + 2 * ol); octx.fillStyle = '#f3efe4'; octx.fillRect(-0.13 * k, -0.17 * k, 0.26 * k, 0.34 * k);
      octx.strokeStyle = RED; octx.lineWidth = 0.018 * k; octx.shadowColor = REDA(.9); octx.shadowBlur = 0.15 * k; octx.beginPath(); octx.arc(0, -0.02 * k, 0.1 * k, 0, 7); octx.stroke(); octx.font = `900 ${Math.round(0.11 * k)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText('A+', 0, -0.015 * k);
      octx.shadowBlur = 0; octx.fillStyle = 'rgba(40,60,120,.7)'; for (let i = 0; i < 3; i++) octx.fillRect(-0.09 * k, (0.1 + i * 0.022) * k, 0.18 * k, 0.006 * k); octx.restore(); }
    if (ch.sweat) { for (let i = 0; i < 2; i++) { const ph = (t * 1.3 + i * 0.5) % 1; const x = P.head.x + (i ? 1 : -1) * rHead * 1.05, y = P.head.y - rHead * 0.3 + ph * rHead * 0.9; octx.save(); octx.globalAlpha = 1 - ph; octx.fillStyle = '#9fd0ff'; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(x, y - 0.06 * k); octx.quadraticCurveTo(x + 0.035 * k, y, x, y + 0.025 * k); octx.quadraticCurveTo(x - 0.035 * k, y, x, y - 0.06 * k); octx.fill(); octx.stroke(); octx.restore(); } }
    if (ch.rope !== null && ch.rope !== undefined) { const ph = ch.rope; const c = Math.cos(ph), sgn = Math.sin(ph); const mx = (P.hL.x + P.hR.x) / 2, my = (P.hL.y + P.hR.y) / 2; const footY = Math.max(P.fL.y, P.fR.y), headY = P.head.y - rHead;
      const cy = c > 0 ? lerp(my, footY + 0.08 * k, c) : lerp(my, headY - 0.12 * k, -c); octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol * 2 + 4; octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(P.hL.x, P.hL.y); octx.quadraticCurveTo(mx, 2 * cy - my, P.hR.x, P.hR.y); octx.stroke(); octx.strokeStyle = RED; octx.lineWidth = 5; octx.stroke(); octx.restore(); }
    if (ch.tag && !CLEAN) { const ta = ch.tagA === undefined ? 1 : ch.tagA; if (ta > 0) { octx.save(); octx.globalAlpha = ta; octx.font = `800 ${Math.round(clamp(0.17 * k, 26, 38))}px Inter, sans-serif`; octx.letterSpacing = '5px'; octx.textAlign = 'center'; octx.textBaseline = 'bottom'; octx.shadowColor = ch.tagCol === '#ff2a3d' ? 'rgba(255,42,61,.9)' : 'rgba(0,0,0,.9)'; octx.shadowBlur = 18; octx.fillStyle = ch.tagCol; octx.fillText(ch.tag, P.head.x, P.head.y - rHead - (0.14 + (ch.tagLift || 0)) * k); octx.restore(); } }
    octx.restore();
  }
}
// ================= 2D overlay =================
const FONT = 'Inter, sans-serif', RED = '#ff2a3d', REDA = a => `rgba(255,42,61,${a})`;
function text(s, x, y, size, weight, color, spacing = 0, alpha = 1, align = 'center', glow) { if (alpha <= 0) return; octx.save(); octx.globalAlpha *= alpha; octx.font = `${weight} ${size}px ${FONT}`; octx.letterSpacing = spacing + 'px'; octx.textAlign = align; octx.textBaseline = 'middle'; octx.shadowColor = glow || 'rgba(0,0,0,.85)'; octx.shadowBlur = glow ? 30 : 16; octx.fillStyle = color; octx.fillText(s, x + (align === 'center' ? spacing / 2 : 0), y); octx.restore(); }
function overlay(c, a, y0 = 0, h = H) { if (a <= 0.002) return; octx.save(); octx.globalAlpha = clamp(a); octx.fillStyle = c; octx.fillRect(0, y0, W, h); octx.restore(); }
const noiseCv = document.createElement('canvas'); noiseCv.width = 360; noiseCv.height = 640;
{ const nc = noiseCv.getContext('2d'); const id = nc.createImageData(360, 640); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } nc.putImageData(id, 0, 0); }

// ================= HUD =================
function hud(big, sub, red, a = 1, pop = 0) { if (a <= 0 || CLEAN) return; const x = 64, y = TT ? 235 : 130; octx.save(); octx.globalAlpha = a;
  octx.translate(x, y); octx.scale(1 + 0.1 * pop, 1 + 0.1 * pop);
  octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'left'; octx.textBaseline = 'middle'; octx.shadowColor = red ? REDA(.9) : 'rgba(0,0,0,.9)'; octx.shadowBlur = red ? 34 : 20; octx.fillStyle = red ? RED : '#fff'; octx.fillText(big, 0, 0);
  const w = octx.measureText(big).width; octx.shadowBlur = 0; octx.fillStyle = RED; octx.fillRect(4, 66, Math.min(w, 120), 6);
  if (sub) { octx.font = `800 30px ${FONT}`; octx.letterSpacing = '7px'; octx.fillStyle = 'rgba(255,255,255,.85)'; octx.shadowColor = 'rgba(0,0,0,.9)'; octx.shadowBlur = 12; octx.fillText(sub, 140, 70); }
  octx.restore(); }
function capRows(rows, t) { if (CLEAN || !rows || !rows.length) return; const y0 = TT ? 1300 : 1560; rows.forEach((r, i) => { const y = y0 + i * 82; const red = r.who === 'HIM'; const sc = 1 + 0.12 * (r.pop || 0);
  octx.save(); octx.translate(64, y); octx.scale(sc, sc); octx.font = `800 38px ${FONT}`; octx.letterSpacing = '3px'; const tw = octx.measureText(r.s).width;
  octx.fillStyle = 'rgba(8,8,10,.78)'; octx.beginPath(); octx.roundRect(0, -32, tw + 150, 64, 14); octx.fill(); octx.fillStyle = red ? RED : '#fff'; octx.beginPath(); octx.roundRect(0, -32, 108, 64, [14, 0, 0, 14]); octx.fill();
  octx.font = `900 28px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#fff' : '#0a0a0c'; octx.fillText(r.who, 56, 2);
  octx.font = `800 38px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'left'; octx.fillStyle = '#fff'; octx.fillText(r.s, 132, 2); octx.restore(); }); }
// paper on a hall desk
function paperQuad(p) { return [scrW(p.x - 0.16, p.y, p.z - 0.11), scrW(p.x + 0.16, p.y, p.z - 0.11), scrW(p.x + 0.16, p.y, p.z + 0.11), scrW(p.x - 0.16, p.y, p.z + 0.11)]; }
function drawDeskPaper(pp, t) { const q = paperQuad(hallPaper(...pp.s)); octx.save(); octx.lineJoin = 'round'; poly(q.map(p => [p.x, p.y])); octx.fillStyle = '#f3efe4'; octx.fill(); octx.strokeStyle = DARK; octx.lineWidth = 3; octx.stroke();
  const at = (u, v) => [lerp(lerp(q[0].x, q[1].x, u), lerp(q[3].x, q[2].x, u), v), lerp(lerp(q[0].y, q[1].y, u), lerp(q[3].y, q[2].y, u), v)];
  octx.strokeStyle = 'rgba(40,60,140,.85)'; octx.lineWidth = 2; const n = 6, tot = pp.lines * n; for (let i = 0; i < n; i++) { const f = clamp(tot - i); if (f <= 0) break; octx.beginPath(); octx.moveTo(...at(0.12, 0.2 + i * 0.12)); octx.lineTo(...at(0.12 + 0.76 * f, 0.2 + i * 0.12)); octx.stroke(); }
  if (pp.grade) { const c = at(0.5, 0.5), r = Math.max(18, Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y) * 0.4); octx.strokeStyle = RED; octx.lineWidth = r * 0.12; octx.beginPath(); octx.arc(c[0], c[1], r, 0, 7); octx.stroke(); octx.font = `900 ${Math.round(r * 1.2)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(pp.grade, c[0], c[1] + r * 0.05); }
  octx.restore(); }
function gradeCard(cx, cy, rot, who, lines, grade, a, stamp) { octx.save(); octx.globalAlpha = a; octx.translate(cx, cy); octx.rotate(rot); const w = 400, h = 540;
  octx.shadowColor = 'rgba(0,0,0,.6)'; octx.shadowBlur = 40; octx.fillStyle = '#f5f1e6'; octx.fillRect(-w / 2, -h / 2, w, h); octx.shadowBlur = 0; octx.strokeStyle = DARK; octx.lineWidth = 8; octx.strokeRect(-w / 2, -h / 2, w, h);
  octx.font = `900 40px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'left'; octx.textBaseline = 'middle'; octx.fillStyle = who === 'HIM' ? RED : '#16181d'; octx.fillText(who, -w / 2 + 34, -h / 2 + 52);
  octx.fillStyle = 'rgba(30,30,40,.35)'; octx.fillRect(-w / 2 + 34, -h / 2 + 84, w - 68, 3);
  octx.strokeStyle = 'rgba(40,60,140,.8)'; octx.lineWidth = 5; octx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = -h / 2 + 130 + i * 42; if (i < lines) { octx.beginPath(); octx.moveTo(-w / 2 + 40, y); for (let s = 1; s <= 14; s++) octx.lineTo(-w / 2 + 40 + s * (w - 90) / 14 * (i % 3 === 2 ? 0.7 : 1), y + Math.sin(s * 2.1 + i) * 4); octx.stroke(); } else { octx.fillStyle = 'rgba(30,30,40,.12)'; octx.fillRect(-w / 2 + 40, y, w - 80, 2); } }
  if (stamp > 0) { const sc = lerp(2.2, 1, easeOut(stamp)); octx.save(); octx.translate(30, 60); octx.rotate(-0.2); octx.scale(sc, sc); octx.globalAlpha = a * clamp(stamp * 3); octx.strokeStyle = RED; octx.lineWidth = 16; octx.shadowColor = REDA(.8); octx.shadowBlur = 20; octx.beginPath(); octx.arc(0, 0, 130, 0, 7); octx.stroke();
    octx.font = `900 ${grade.length > 1 ? 150 : 190}px ${FONT}`; octx.letterSpacing = '0px'; octx.textAlign = 'center'; octx.fillStyle = RED; octx.fillText(grade, 0, 8); octx.restore(); }
  octx.restore(); }
function calendarXs(n) { const C = CAL; for (let i = 0; i < Math.min(n, 28); i++) { const cx = i % 7, cy = Math.floor(i / 7); const u = (10 + (cx + 0.5) * 33.7) / 256, v = (44 + (cy + 0.5) * 37) / 200; const p = scrW(C.x - C.w / 2 + u * C.w, C.y + C.h / 2 - v * C.h, C.z + 0.01);
  const s = Math.max(3, 0.022 * HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.5, p.w.distanceTo(camera.position)))); octx.save(); octx.strokeStyle = RED; octx.lineWidth = Math.max(2, s * 0.5); octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(p.x - s, p.y - s); octx.lineTo(p.x + s, p.y + s); octx.moveTo(p.x + s, p.y - s); octx.lineTo(p.x - s, p.y + s); octx.stroke(); octx.restore(); } }
function drawRingAt(pos, t) { const p = scrW(...pos); octx.save(); octx.strokeStyle = 'rgba(170,200,255,0.9)'; octx.lineWidth = 4; octx.lineCap = 'round'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 14;
  for (let i = 0; i < 3; i++) { const ph = ((t * 2.5) + i / 3) % 1; octx.globalAlpha = 1 - ph; const r = 10 + ph * 40; octx.beginPath(); octx.arc(p.x, p.y, r, -2.4, -0.7); octx.stroke(); octx.beginPath(); octx.arc(p.x, p.y, r, Math.PI - 2.4 + Math.PI, Math.PI - 0.7 + Math.PI); octx.stroke(); }
  octx.fillStyle = '#a9ccff'; octx.globalAlpha = 1; octx.fillRect(p.x - 6, p.y - 4, 12, 8); octx.restore(); }

// ================= master =================
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const S = sceneAt(t);
  house.visible = S.set === 'house'; hall.visible = S.set === 'hall'; ALL.forEach(c => c.root.visible = S.chars.includes(c));
  scene.background.setHex(S.bg); scene.fog.color.copy(scene.background); scene.fog.density = 0.006;
  ensureSize(H); HH = H; OFFY = 0; camera.fov = S.cam.fov; camera.updateProjectionMatrix();
  const shk = 0.05 * pulse(t, T_FULL, 0.35) + 0.04 * pulse(t, T_GRADE + 0.25, 0.25) + 0.03 * pulse(t, T_DROP, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
  composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H);
  if (S.set === 'house') { calendarXs(t < MONT ? 1 : t < T_EXAM ? Math.round(dayAt(t) * 28 / 60) : 28); if (S.ring) drawRingAt(PHONE_U, t); }
  if (S.papers) S.papers.forEach(p => drawDeskPaper(p, t));
  drawSticks(S.chars, null, t);
  if (S.set === 'hall' || (S.set === 'house' && t < T_DROP)) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const x = (rnd(i) * W + t * (8 + rnd(i + 1) * 14) + Math.sin(t * 0.7 + i) * 20) % W, y = (rnd(i + 9) * H + t * (5 + rnd(i + 4) * 8)) % H; const a = 0.12 + 0.18 * rnd(i + 2); octx.fillStyle = `rgba(255,236,200,${a})`; octx.beginPath(); octx.arc(x, y, 1.5 + rnd(i + 5) * 2.5, 0, 7); octx.fill(); } octx.restore(); }
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  // HUD
  const ck = clockAt(t);
  if (t < MONT) hud(ck, t < T_DROP ? 'MONDAY' : t < 9 ? 'SCHOOL' : t < 13 ? 'AFTER SCHOOL' : 'NIGHT', t >= 13, 1, Math.max(pulse(t, 0, 0.3), pulse(t, T_DROP, 0.3), pulse(t, 9, 0.3), pulse(t, 13, 0.3)));
  else if (t < T_EXAM) hud(`DAY ${dayAt(t)}`, null, false, 1, Math.exp(-((t - MONT) % SEG) * 12) * 0.6);
  else if (t < T_FULL) hud('EXAM', 'DAY 60', true, 1, pulse(t, T_EXAM, 0.3));
  else if (t >= T_NIGHT2) hud(ck, 'TONIGHT', true, prog(t, T_NIGHT2, T_NIGHT2 + 0.3));
  capRows(S.caps, t);
  if (S.cards !== null && S.cards !== undefined) { overlay('#000', 0.55 * S.cards); const st = prog(t, T_GRADE + 0.25, T_GRADE + 0.45), st2 = prog(t, T_GRADE + 0.55, T_GRADE + 0.75); const sl = easeOut(S.cards);
    gradeCard(lerp(-300, 290, sl), 960, -0.07, 'YOU', 1, 'F', 1, st); gradeCard(lerp(1380, 790, sl), 1000, 0.06, 'HIM', 9, 'A+', 1, st2); }
  if (S.set === 'hall' && t >= T_FULL && !CLEAN) { const Y = TT ? 430 : 330, off = 1 - prog(t, 26.4, 26.75);
    text('Same school.', W / 2, Y, 72, 800, '#fff', 1, prog(t, 23.3, 23.5) * off); text('Same teachers.', W / 2, Y + 92, 72, 800, '#fff', 1, prog(t, 24.3, 24.5) * off);
    octx.save(); const sc = 1 + 0.15 * pulse(t, 25.3, 0.3); octx.translate(W / 2, Y + 200); octx.scale(sc, sc); text('Different nights.', 0, 0, 88, 900, RED, 2, prog(t, 25.3, 25.5) * off, 'center', REDA(.95)); octx.restore(); }
  if (t >= 28.2 && !CLEAN) { const a = prog(t, 28.2, 28.5); const sc = lerp(1.2, 1, easeOut(prog(t, 28.2, 28.55))); octx.save(); octx.translate(W / 2, TT ? 470 : 380); octx.scale(sc, sc); text('Tonight is', 0, -55, 70, 800, '#fff', 1, a); text('the real exam.', 0, 40, 88, 900, RED, 2, a, 'center', REDA(.95)); octx.restore(); }
  overlay(RED, 0.2 * pulse(t, 25.3, 0.25) + 0.15 * pulse(t, T_GRADE + 0.25, 0.15) + 0.15 * pulse(t, T_GRADE + 0.55, 0.15));
  overlay('#fff', 0.85 * pulse(t, T_FULL, 0.3) + 0.4 * pulse(t, T_DROP, 0.2) + 0.25 * pulse(t, 9, 0.15) + 0.25 * pulse(t, T_EXAM, 0.15) + 0.3 * pulse(t, T_NIGHT2, 0.2));
  overlay('#000', Math.max(t < 0.12 ? 1 - t / 0.12 : 0, prog(t, 29.2, 30)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const k2 = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(k2) * 300, -rnd(k2 + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
