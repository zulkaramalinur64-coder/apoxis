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

// ================= 2D stickmen =================
let HH = H, OFFY = 0; const _v = new THREE.Vector3(), _f = new THREE.Vector3();
function scrW(x, y, z) { _v.set(x, y, z); const w = _v.clone(); _v.project(camera); return { x: (_v.x + 1) / 2 * W, y: OFFY + (1 - _v.y) / 2 * HH, z: _v.z, w }; }
function scr(obj, x = 0, y = 0, z = 0) { _v.set(x, y, z); obj.localToWorld(_v); return scrW(_v.x, _v.y, _v.z); }
function mixHex(a, b, t) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; }
const DARK = '#0a0c10'; const _bp = new THREE.Vector3(), _bn = new THREE.Vector3(), _bf = new THREE.Vector3(), _bu = new THREE.Vector3(), _bq = new THREE.Quaternion();
const poly = pts => { octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]); octx.closePath(); };
function drawSticks(list, R, t) {
  camera.updateMatrixWorld(); camera.getWorldDirection(_f);
  const L = list.filter(c => c.root.visible).map(c => { c.root.updateMatrixWorld(true); const p = scr(c.pelvis); return { c, d: p.w.clone().sub(camera.position).dot(_f) }; }).sort((a, b) => b.d - a.d);
  for (const { c: ch, d } of L) {
    if (d < 0.2) continue;
    const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d) * (ch.sz || 1); const b = Math.max(0, ch.bulk), fat = ch.fat;
    const P = { head: scr(ch.neck, 0, 0.17, 0), neck: scr(ch.neck), pel: scr(ch.pelvis, 0, 0.02, 0) };
    for (const s of ['L', 'R']) { const A = ch.arms[s], Lg = ch.legs[s]; P['s' + s] = scr(A.sho); P['e' + s] = scr(A.el); P['h' + s] = scr(A.hand); P['p' + s] = scr(Lg.hip); P['k' + s] = scr(Lg.knee); P['f' + s] = scr(Lg.foot); }
    const far = P.sL.z > P.sR.z ? 'L' : 'R', near = far === 'L' ? 'R' : 'L';
    const ol = Math.max(3, 0.022 * k);
    const base = ch.bodyCol || mixHex('#f6f7fa', '#6e7279', ch.grey), shade = ch.shadeCol || mixHex('#d8dce3', '#5b5f66', ch.grey); const OLC = ch.olCol || DARK;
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
    const legS = (sd, col) => { add(limbPoly(P['p' + sd], P['k' + sd], (0.13 + 0.075 * b + 0.11 * fat) * k, (0.1 + 0.03 * b + 0.05 * fat) * k, 0.05 * b * k, 0.35, 0.4), col); add(limbPoly(P['k' + sd], P['f' + sd], (0.1 + 0.035 * b + 0.06 * fat) * k, (0.078 + 0.012 * b + 0.025 * fat) * k, 0.045 * b * k, 0.28, -0.5), col); };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], (0.1 + 0.07 * b + 0.06 * fat) * k, (0.082 + 0.028 * b + 0.035 * fat) * k, 0.075 * b * k, 0.5, 0.7), col); add(limbPoly(P['e' + sd], P['h' + sd], (0.088 + 0.05 * b + 0.035 * fat) * k, (0.066 + 0.014 * b + 0.015 * fat) * k, 0.035 * b * k, 0.22), col);
      const hd = P['h' + sd], el = P['e' + sd], dx = hd.x - el.x, dy = hd.y - el.y, L = Math.hypot(dx, dy) || 1; circ({ x: hd.x + dx / L * 0.02 * k, y: hd.y + dy / L * 0.02 * k }, (0.04 + 0.01 * b) * k, col); };
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2;
      // half-width profile from neck (0) to pelvis (1): neck, traps, round delts, chest/lats, waist, hips
      const wSh = Math.max((0.1 + 0.06 * b) * k, sep + (0.045 + 0.05 * b) * k);
      const prof = [[0, (0.052 + 0.03 * b) * k], [0.05, (0.07 + 0.07 * b) * k], [0.13, wSh * 0.93], [0.2, wSh], [0.3, wSh * 0.96], [0.42, wSh * (0.86 - 0.04 * b)], [0.62, Math.max((0.082 + 0.035 * b + 0.05 * fat) * k, wSh * 0.6)], [0.8, Math.max((0.085 + 0.035 * b + 0.06 * fat) * k, wSh * 0.6)], [1, Math.max((0.09 + 0.03 * b + 0.03 * fat) * k, wSh * 0.62)]];
      if (fat > 0) { const FB = [0.02, 0.04, 0.035, 0.04, 0.06, 0.08, 0.1, 0.1, 0.07]; prof.forEach((p, j) => p[1] += FB[j] * fat * k); }
      const wAt = tt => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < tt) i++; const [t0, w0] = prof[i], [t1, w1] = prof[i + 1]; const f = clamp((tt - t0) / (t1 - t0)); return lerp(w0, w1, (1 - Math.cos(f * Math.PI)) / 2); };
      const pts = []; const M = 24;
      const side = sg => { const a = []; for (let i = 0; i <= M; i++) { const tt = i / M; const w = wAt(tt); a.push([N.x - ux * len * tt + sg * nx * w, N.y - uy * len * tt + sg * ny * w]); } return a; };
      const Lp = side(1), Rp = side(-1); const hw = wAt(1);
      pts.push(...Lp);
      for (let i = 1; i < 8; i++) { const f = Math.PI * i / 8; pts.push([Pv.x + nx * Math.cos(f) * hw - ux * Math.sin(f) * hw * 0.6, Pv.y + ny * Math.cos(f) * hw - uy * Math.sin(f) * hw * 0.6]); }
      pts.push(...Rp.reverse());
      const nw = wAt(0); for (let i = 1; i < 8; i++) { const f = Math.PI - Math.PI * i / 8; pts.push([N.x + nx * Math.cos(f) * nw + ux * Math.sin(f) * nw * 0.5, N.y + ny * Math.cos(f) * nw + uy * Math.sin(f) * nw * 0.5]); }
      add(pts, col);
      // muscle definition lines
      const at = (tt, off) => [N.x - ux * len * tt + nx * off, N.y - uy * len * tt + ny * off];
      const ln = (p0, c, p1, w = 0.011) => shapes.push({ line: [p0, c, p1], w: w * k });
      if (fat > 0.35) shapes.push({ line: [at(0.03, -0.09 * k), at(0.08, 0), at(0.03, 0.09 * k)], w: 0.011 * k });
      if (b > 0.2 && fat < 0.35) {
        const pw = wSh * 0.72;
        ln(at(0.2, 0), at(0.33, 0), at(0.4, 0));                                    // sternum
        ln(at(0.4, 0), at(0.45, pw * 0.55), at(0.33, pw)); ln(at(0.4, 0), at(0.45, -pw * 0.55), at(0.33, -pw));   // pec undersides
        ln(at(0.17, wSh * 0.62), at(0.24, wSh * 0.78), at(0.31, wSh * 0.74), 0.009); ln(at(0.17, -wSh * 0.62), at(0.24, -wSh * 0.78), at(0.31, -wSh * 0.74), 0.009);  // delt/pec split
      }
      if (b > 0.35 && fat < 0.2) {
        ln(at(0.48, 0), at(0.66, 0), at(0.86, 0), 0.009);                             // linea alba
        for (const tt of [0.55, 0.65, 0.75]) { const aw = wAt(tt) * 0.42; ln(at(tt, -aw), at(tt + 0.015, 0), at(tt, aw), 0.008); }
        const vw = wAt(0.8) * 0.75; ln(at(0.8, vw), at(0.9, vw * 0.55), at(0.98, vw * 0.2), 0.009); ln(at(0.8, -vw), at(0.9, -vw * 0.55), at(0.98, -vw * 0.2), 0.009);   // V-lines
      } else if (b > 0.05) shapes.push({ line: [at(0.3, -wSh * 0.5), at(0.34, 0), at(0.3, wSh * 0.5)], w: 0.012 * k });
    };
    const belly = () => { if (fat < 0.05) return;
      ch.pelvis.getWorldPosition(_bp); ch.neck.getWorldPosition(_bn); ch.spine.getWorldQuaternion(_bq); _bf.set(1, 0, 0).applyQuaternion(_bq); _bu.copy(_bn).sub(_bp);
      const away = _bf.dot(_f) > 0.25; if (away && !ch._bellyBack) return; if (!away && ch._bellyBack) return;
      const c3 = _bp.clone().addScaledVector(_bu, 0.36).addScaledVector(_bf, 0.11 * fat); const C = scrW(c3.x, c3.y, c3.z);
      const N = P.neck, Pv = P.pel; const ang = Math.atan2(N.y - Pv.y, N.x - Pv.x) + Math.PI / 2;
      const rx = (0.1 + 0.15 * fat) * k, ry = (0.1 + 0.13 * fat) * k; const pts = [];
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const sag = Math.sin(a) > 0 ? 1 + 0.12 * Math.sin(a) : 1; const x = Math.cos(a) * rx, y = Math.sin(a) * ry * sag; pts.push([C.x + x * Math.cos(ang) - y * Math.sin(ang), C.y + x * Math.sin(ang) + y * Math.cos(ang)]); }
      add(pts, base);
      // navel + soft underside crease + side shading
      const lp = (u, v) => [C.x + u * rx * Math.cos(ang) - v * ry * Math.sin(ang), C.y + u * rx * Math.sin(ang) + v * ry * Math.cos(ang)];
      if (away) return;
      shapes.push({ line: [lp(-0.08, 0.28), lp(0, 0.36), lp(0.08, 0.28)], w: 0.014 * k });
      shapes.push({ line: [lp(-0.7, 0.72), lp(0, 1.02), lp(0.7, 0.72)], w: 0.01 * k });
    };
    legS(far, shade); armS(far, shade); ch._bellyBack = true; belly(); ch._bellyBack = false; torso(base); legS(near, base); belly(); armS(near, base);
    const rHead = 0.165 * k * (1 + 0.1 * fat);
    octx.save(); octx.globalAlpha = ch.alpha === undefined ? 1 : ch.alpha; octx.lineCap = 'round'; octx.lineJoin = 'round';
    const glow = ch.grey > 0.5 ? 'rgba(0,0,0,0)' : (ch.glowCol || (ch.red ? 'rgba(255,70,80,0.5)' : 'rgba(255,255,255,0.28)'));
    octx.shadowColor = glow; octx.shadowBlur = (ch.glowK || 0.3) * k; octx.fillStyle = OLC; octx.strokeStyle = OLC; octx.lineWidth = ol * 2;
    for (const sh of shapes) if (sh.pts) { poly(sh.pts); octx.fill(); octx.stroke(); }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)';
    for (const sh of shapes) {
      if (sh.line) { octx.beginPath(); octx.moveTo(...sh.line[0]); octx.quadraticCurveTo(...sh.line[1], ...sh.line[2]); octx.strokeStyle = 'rgba(10,12,16,0.35)'; octx.lineWidth = sh.w; octx.stroke(); continue; }
      poly(sh.pts); octx.strokeStyle = OLC; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill();
    }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill();
    if (ch.eyes) { const ex = P.head.x + (ch.eyeDir || 1) * rHead * 0.3; octx.fillStyle = ch.eyes; octx.shadowColor = ch.eyes; octx.shadowBlur = rHead * 0.8; for (const o of [-0.28, 0.28]) { octx.beginPath(); octx.ellipse(ex + o * rHead * 0.9, P.head.y - rHead * 0.1, rHead * 0.16, rHead * 0.09, 0, 0, 7); octx.fill(); } octx.shadowBlur = 0; }
    if (ch.chest) { const cx = lerp(P.neck.x, P.pel.x, 0.35), cy = lerp(P.neck.y, P.pel.y, 0.35); octx.font = `900 ${Math.round(0.13 * k)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#fff'; octx.shadowColor = '#fff'; octx.shadowBlur = 0.15 * k; octx.fillText(ch.chest, cx, cy); octx.shadowBlur = 0; }
    if (ch.inBed) drawBlanket(R);
    // held props
    const hm = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 };
    if (ch.phoneOn) { const hp = ch.inBed ? hm : P.hR; octx.save(); octx.translate(hp.x, hp.y - 0.02 * k); octx.fillStyle = DARK; octx.beginPath(); octx.roundRect(-0.04 * k, -0.065 * k, 0.08 * k, 0.13 * k, 0.014 * k); octx.fill(); octx.fillStyle = '#a9ccff'; octx.shadowColor = '#9cc4ff'; octx.shadowBlur = 0.25 * k; octx.fillRect(-0.028 * k, -0.052 * k, 0.056 * k, 0.104 * k); octx.restore();
      octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createRadialGradient(P.head.x, P.head.y, 0, P.head.x, P.head.y, rHead * 2.2); gr.addColorStop(0, 'rgba(90,140,255,0.35)'); gr.addColorStop(1, 'rgba(90,140,255,0)'); octx.fillStyle = gr; octx.fillRect(P.head.x - rHead * 2.2, P.head.y - rHead * 2.2, rHead * 4.4, rHead * 4.4); octx.restore(); }
    if (ch.book) { octx.save(); octx.translate(hm.x, hm.y - 0.03 * k); octx.rotate(-0.15); octx.fillStyle = DARK; octx.fillRect(-0.13 * k - ol, -0.09 * k - ol, 0.26 * k + 2 * ol, 0.18 * k + 2 * ol); octx.fillStyle = '#c0392b'; octx.fillRect(-0.13 * k, -0.09 * k, 0.13 * k, 0.18 * k); octx.fillStyle = '#e74c3c'; octx.fillRect(0, -0.09 * k, 0.13 * k, 0.18 * k); octx.fillStyle = '#f3ead8'; octx.fillRect(-0.11 * k, -0.075 * k, 0.1 * k, 0.15 * k); octx.fillRect(0.01 * k, -0.075 * k, 0.1 * k, 0.15 * k); octx.restore(); }
    if (ch.dumb) for (const s of ['L', 'R']) { const h = P['h' + s]; octx.save(); octx.translate(h.x, h.y); octx.fillStyle = DARK; octx.fillRect(-0.13 * k, -0.018 * k, 0.26 * k, 0.036 * k); octx.beginPath(); octx.roundRect(-0.16 * k, -0.075 * k, 0.07 * k, 0.15 * k, 0.015 * k); octx.roundRect(0.09 * k, -0.075 * k, 0.07 * k, 0.15 * k, 0.015 * k); octx.fill(); octx.restore(); }
    if (ch.gloves) for (const s of ['L', 'R']) { const h = P['h' + s], e = P['e' + s]; const dx = h.x - e.x, dy = h.y - e.y, Ln = Math.hypot(dx, dy) || 1; const gr = (0.066 + 0.014 * b) * k, cx = h.x + dx / Ln * gr * 0.45, cy = h.y + dy / Ln * gr * 0.45;
      octx.fillStyle = DARK; octx.beginPath(); octx.arc(cx, cy, gr + ol, 0, 7); octx.fill(); octx.fillStyle = ch.gloveCol || '#d81e30'; octx.beginPath(); octx.arc(cx, cy, gr, 0, 7); octx.fill();
      octx.fillStyle = 'rgba(255,255,255,.35)'; octx.beginPath(); octx.arc(cx - gr * 0.3, cy - gr * 0.35, gr * 0.32, 0, 7); octx.fill();
      octx.fillStyle = '#f2f2f4'; octx.strokeStyle = DARK; octx.lineWidth = ol; const wx = h.x - dx / Ln * gr * 0.55, wy = h.y - dy / Ln * gr * 0.55; octx.beginPath(); octx.arc(wx, wy, gr * 0.55, 0, 7); octx.fill(); octx.stroke();
      octx.fillStyle = DARK; octx.beginPath(); octx.arc(cx, cy, gr + ol * 0.2, 0, 7); octx.globalAlpha = 0; octx.fill(); octx.globalAlpha = 1; }
    if (ch.peel) { const hp = P.head; octx.save(); octx.translate(hp.x, hp.y - rHead * 0.85); octx.rotate(0.25); octx.fillStyle = '#f4d23c'; octx.strokeStyle = DARK; octx.lineWidth = ol * 1.2;
      for (const a of [-0.9, 0, 0.9]) { octx.save(); octx.rotate(a); octx.beginPath(); octx.ellipse(0, -rHead * 0.35, rHead * 0.16, rHead * 0.42, 0, 0, 7); octx.fill(); octx.stroke(); octx.restore(); }
      octx.fillStyle = '#5a4a1a'; octx.beginPath(); octx.arc(0, 0, rHead * 0.1, 0, 7); octx.fill(); octx.restore(); }
    if (window.EXTRA) window.EXTRA(ch, P, rHead, k, ol);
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
// ================= STAMPEDE — Motivation / Ego / Discipline vs a bull herd, 40 s =================
const D1 = 5, D2 = 33, DUR = 40, V = 7;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.3, q.w.distanceTo(camera.position)));
renderer.capabilities && (THREE.Texture.DEFAULT_ANISOTROPY = renderer.capabilities.getMaxAnisotropy());

// ---------- poses ----------
const JUMP = { lean: 0.3, head: -0.15, L: [1.25, -1.6, 0.08], R: [0.35, -0.5, 0.08], aL: [1.1, 0.35, 0.5, 0], aR: [-0.7, 0.25, 0.7, 0] };
const VAULT = { lean: 0.45, head: -0.1, L: [1.5, -1.2, 0.2], R: [1.2, -1.5, 0.2], aL: [1.2, 0.2, 0.1, 0], aR: [1.2, 0.2, 0.1, 0] };
const KNEES = { lean: 0.75, head: -0.35, py: -0.06, L: [0.45, -0.5, 0.18], R: [0.45, -0.5, 0.18], aL: [0.6, 0.15, 0.2, 0], aR: [0.6, 0.15, 0.2, 0] };
const FLAIL = { lean: -0.3, head: 0.3, L: [0.6, -0.4, 0.1], R: [0.2, -0.2, 0.1], aL: [1.8, 0.8, 0.3, 0], aR: [2.4, 0.5, 0.2, 0] };
const CAPE = t => ({ lean: -0.05, head: -0.1, L: [0.3, -0.1, 0.25], R: [-0.25, 0, 0.25], aL: [1.2 + 0.2 * Math.sin(t * 9), 0.5, 0.3, 0], aR: [1.0 + 0.2 * Math.sin(t * 9 + 1), 0.6, 0.5, 0] });
const FLEXP = { lean: -0.05, head: -0.15, L: [0.1, -0.1, 0.12], R: [-0.1, 0, 0.12], aL: [0, 1.5, 0, 1.75], aR: [0, 1.5, 0, 1.75] };
const runPose = (ph, k = 1, tired = 0) => { const p = gaitPose(ph, true); p.lean = lerp(0.12, 0.3, k) + 0.15 * tired; p.head = -0.1 + 0.3 * tired; return p; };

// ---------- the three runners ----------
const PANELS = [
  { name: 'MOTIVATION', sub: 'Starts fast. Burns out faster.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'BURNED OUT', env: 'meadow',
    sky: ['#1d58b8', '#5f9fe0', '#ffe2b8'], sun: 0xfff0d0, haze: '#d8c8a8', ink: '#13240f' },
  { name: 'EGO', sub: 'Thinks he can fight it.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 2000, stamp: 'TOSSED', env: 'canyon',
    sky: ['#24123f', '#a24a8c', '#ffb48a'], sun: 0xffa080, haze: '#c88a6a', ink: '#1c0d10' },
  { name: 'DISCIPLINE', sub: 'Same pace. Every day.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 4000, stamp: '', env: 'prairie',
    sky: ['#3a0c10', '#d8502a', '#ffd08a'], sun: 0xffb070, haze: '#d9a86a', ink: '#1e0e06' },
];
const [MOT, EGO, DIS] = PANELS;
const lin = (P, t) => P.x0 + V * t;
const gapM = t => t < D1 ? 2.6 : t < 8.5 ? lerp(2.6, 9.5, ease(prog(t, D1, 8.5))) : 9.5;
const gapE = t => t < D1 ? 2.6 : lerp(2.6, 5.2, ease(prog(t, D1, 7))) + 0.25 * Math.sin((t - D1) * 1.1) * prog(t, D1, 7);
const gapD = t => t < D1 ? 2.6 : t < 27 ? lerp(2.6, 3.6, ease(prog(t, D1, 7))) + 0.12 * Math.sin((t - 7) * 1.4) * prog(t, 7, 8) : t < 32.78 ? lerp(3.6 + 0.12 * Math.sin(20 * 1.4), 2.05, Math.pow(prog(t, 27, 32.78), 1.3)) : t < D2 ? 2.05 : lerp(2.05, 4.6, easeOut(prog(t, D2, 34.6)));
// MOTIVATION decelerates 10.4 -> 11.9 then stops
const TM0 = 10.4, TM1 = 11.9;
MOT.pos = t => { const P = MOT; if (t < TM0) return lin(P, t) + gapM(t); const r0 = lin(P, TM0) + gapM(TM0); const tau = Math.min(t, TM1) - TM0; return r0 + V * tau - V * tau * tau / (2 * (TM1 - TM0)); };
const TE = 19.4; EGO.pos = t => lin(EGO, Math.min(t, TE)) + gapE(Math.min(t, TE));
// finale: grabs a saddle (TG), slows (TS..TJ), backflips (TJ..TL) and lands riding the lead bull
const TG = 34.45, TS = 34.7, TJ = 35.2, TL = 36.0, SEAT_DX = -0.05;
const xTS = lin(DIS, TS) + gapD(TS), xTJ = xTS + V * (TJ - TS) - 4 * (TJ - TS) * (TJ - TS) / (2 * (TJ - TS)), xTL = lin(DIS, TL) + SEAT_DX;
DIS.pos = t => t < TS ? lin(DIS, t) + gapD(t) : t < TJ ? xTS + V * (t - TS) - 4 * (t - TS) * (t - TS) / (2 * (TJ - TS)) : t < TL ? lerp(xTJ, xTL, prog(t, TJ, TL)) : lin(DIS, t) + SEAT_DX;
const SADX = lin(DIS, TG) + gapD(TG) + 0.15;
const bullBob = x => 0.05 * Math.sin(2 * (x - DIS.x0) * 2 * Math.PI / 3.4);
const seatY = t => 1.3 + bullBob(lin(DIS, t));
DIS.fence = lin(DIS, 9.0) + gapD(9.0) + 0.05; DIS.log = lin(DIS, 17.5) + gapD(17.5) + 0.05;
const DT = 1 / 240, NS = Math.ceil(41 / DT);
PANELS.forEach(P => { P.rx = new Float32Array(NS); P.rph = new Float32Array(NS); P.rv = new Float32Array(NS); let ph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT, x = P.pos(t); P.rx[k] = x; const v = k ? (x - P.rx[k - 1]) / DT : V; P.rv[k] = v; ph += Math.max(0, v) * DT * Math.PI / 1.15; P.rph[k] = ph; }
  P.outT = 99; if (P !== DIS) for (let k = 0; k < NS; k++) if (lin(P, k * DT) + 1.25 >= P.rx[k]) { P.outT = k * DT; break; } });
const at = (arr, t) => { const f = clamp(t, 0, 40.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
const arc = (t, tc, w, h) => { const u = prog(t, tc - w, tc + w); return u > 0 && u < 1 ? h * Math.sin(Math.PI * u) : 0; };
const bullT = (P, x) => (x - P.x0) / V;   // time when a bull centre reaches x

// ---------- crisp textures ----------
const TX = (w, h, f, rep) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const strokes = (g, w, h, n, cols, len = [3, 9], wid = [1, 2.2]) => { for (let i = 0; i < n; i++) { g.strokeStyle = cols[i % cols.length]; g.lineWidth = wid[0] + Math.random() * (wid[1] - wid[0]); const x = Math.random() * w, y = Math.random() * h, l = len[0] + Math.random() * (len[1] - len[0]), a = -Math.PI / 2 + (Math.random() - 0.5) * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } };
const GROUND = {
  meadow: TX(1024, 1024, (g, w, h) => { g.fillStyle = '#4d7a2c'; g.fillRect(0, 0, w, h); strokes(g, w, h, 60000, ['rgba(30,60,18,.5)', 'rgba(110,160,60,.45)', 'rgba(150,190,80,.35)', 'rgba(60,100,30,.5)']); for (let i = 0; i < 900; i++) { g.fillStyle = ['#fff6d0', '#ffd23a', '#ff7eb6', '#e8f0ff'][i % 4]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1.6 + Math.random() * 1.6, 0, 7); g.fill(); } }, [70, 14]),
  canyon: TX(1024, 1024, (g, w, h) => { g.fillStyle = '#a4552e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40000; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(70,25,10,${Math.random() * 0.25})` : `rgba(240,160,100,${Math.random() * 0.2})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.strokeStyle = 'rgba(60,20,8,.45)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 600; i++) { g.fillStyle = ['#6e3a22', '#c98a5a', '#5a2c18'][i % 3]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 1.5 + Math.random() * 3, Math.random() * 3, 0, 7); g.fill(); } }, [70, 14]),
  prairie: TX(1024, 1024, (g, w, h) => { g.fillStyle = '#b4873c'; g.fillRect(0, 0, w, h); strokes(g, w, h, 60000, ['rgba(90,60,20,.45)', 'rgba(235,200,120,.4)', 'rgba(200,150,70,.45)', 'rgba(120,80,30,.4)'], [4, 12]); }, [70, 14]),
};
const PATH = {
  meadow: TX(1024, 256, (g, w, h) => { g.fillStyle = '#8a7048'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(50,35,20,${Math.random() * 0.3})` : `rgba(220,190,140,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } hoof(g, w, h, '#4a3a24'); }, [120, 1]),
  canyon: TX(1024, 256, (g, w, h) => { g.fillStyle = '#c47a48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(80,30,10,${Math.random() * 0.3})` : `rgba(250,200,150,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } hoof(g, w, h, '#6a3418'); }, [120, 1]),
  prairie: TX(1024, 256, (g, w, h) => { g.fillStyle = '#9a7448'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(60,40,20,${Math.random() * 0.3})` : `rgba(240,210,160,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } hoof(g, w, h, '#4e3820'); }, [120, 1]),
};
function hoof(g, w, h, c) { g.strokeStyle = c; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = 30 + Math.random() * (h - 60); g.beginPath(); g.arc(x, y, 7, 0.3, Math.PI - 0.3); g.stroke(); g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + 8); g.stroke(); } }
function skyTex(P) { return canvasTex(512, 1024, (g, w, h) => { const c = P.sky; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.66, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = w * (P.env === 'canyon' ? 0.25 : 0.72), sy = h * (P.env === 'meadow' ? 0.36 : 0.6); const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 260); sg.addColorStop(0, 'rgba(255,250,235,1)'); sg.addColorStop(0.12, 'rgba(255,236,200,.85)'); sg.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = P.env === 'canyon' ? '#f6eedd' : '#fff8e8'; g.beginPath(); g.arc(sx, sy, P.env === 'prairie' ? 46 : 26, 0, 7); g.fill();
  if (P.env === 'canyon') { g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 160; i++) { g.globalAlpha = Math.random() * 0.8; g.fillRect(Math.random() * w, Math.random() * h * 0.45, 1.5, 1.5); } g.globalAlpha = 1; }
  for (let i = 0; i < 14; i++) { const x = Math.random() * w, y = h * (0.12 + Math.random() * 0.42); g.globalAlpha = 0.18 + Math.random() * 0.2; g.fillStyle = i % 3 ? c[2] : '#ffffff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 22 - 44, y + (k % 2) * 6, 40 + Math.random() * 30, 9 + Math.random() * 6, 0, 0, 7); g.fill(); } } g.globalAlpha = 1;
  // two painted silhouette ridges for depth
  for (const [y0, amp, col, a] of [[0.6, 50, c[1], 0.5], [0.64, 34, c[0], 0.35]]) { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.02 + y0 * 30)) - 14 * Math.sin(x * 0.11)); g.lineTo(w, h); g.fill(); } g.globalAlpha = 1; }); }

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x3a2a14, 0.75); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);

// ---------- environments ----------
const M = (c, r = 0.9, f = true) => std(c, r, 0, { flatShading: f });
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.45);
  const L = 460, cx = P.x0 + L / 2 - 30; const R = i => rnd(i * 7.31 + idx * 101.7);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(L, 100), std(0xffffff, 0.95, 0, { map: GROUND[P.env] })); ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0, -30); ground.receiveShadow = true; g.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(L, 2.4), std(0xffffff, 0.95, 0, { map: PATH[P.env] })); path.rotation.x = -Math.PI / 2; path.position.set(cx, 0.006, -0.2); path.receiveShadow = true; g.add(path);
  const add = (m, x, y, z, sh = true) => { m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
  const far = (i, z0, z1) => z0 - R(i) * (z1 - z0) * -1;
  if (P.env === 'meadow') {
    const lf = [M(0x2f5a22), M(0x3d6e2a), M(0x4a7f30)], bark = M(0x4a3020);
    for (let i = 0; i < 80; i++) { const x = P.x0 - 25 + i * 5.6 + R(i) * 3, z = -6 - R(i + 1) * 22, s = 0.8 + R(i + 2) * 1.0;
      if (R(i + 3) > 0.45) { add(new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.13 * s, 1.6 * s, 7), bark), x, 0.8 * s, z); for (let k = 0; k < 3; k++) add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 * s * (1 - k * 0.15), 1), lf[(i + k) % 3]), x + (k - 1) * 0.35 * s, 1.8 * s + k * 0.35 * s, z + (k % 2) * 0.2); }
      else for (let k = 0; k < 3; k++) add(new THREE.Mesh(new THREE.ConeGeometry(0.75 * s * (1 - k * 0.22), 1.1 * s, 8), lf[k]), x, 0.8 * s + k * 0.55 * s, z); }
    for (let i = 0; i < 220; i++) { const x = P.x0 - 25 + i * 2 + R(i + 9) * 2, z = R(i + 10) > 0.5 ? 1.4 + R(i + 11) * 2 : -1.6 - R(i + 11) * 5; const c = [0xfff6d0, 0xffd23a, 0xff7eb6, 0xc8a0ff][i % 4];
      for (let k = 0; k < 4; k++) add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), M(c, 0.7)), x + (R(i + k) - 0.5) * 0.4, 0.12 + R(i + k + 2) * 0.1, z + (R(i + k + 5) - 0.5) * 0.3, false);
      add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 5), M(0x3a6a24)), x, 0.17, z); }
    for (let i = 0; i < 70; i++) { add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), M(0x6a4a30)), P.x0 - 25 + i * 6.5, 0.45, -4.2); add(new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.06, 0.04), M(0x7a5a3a)), P.x0 - 25 + i * 6.5 + 3.25, 0.7, -4.2); add(new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.06, 0.04), M(0x7a5a3a)), P.x0 - 25 + i * 6.5 + 3.25, 0.4, -4.2); }
    for (let i = 0; i < 4; i++) { const bx = P.x0 + 20 + i * 100; add(new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), M(0xa8322a)), bx, 1.5, -24); const rf = add(new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3.2, 3), M(0x3a2a24)), bx, 3.3, -24); rf.rotation.set(Math.PI / 2, 0, Math.PI / 2); rf.scale.set(1, 1, 0.5); add(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 4.5, 14), M(0xc9ccd2, 0.4)), bx + 3, 2.25, -24); }
    const mm = M(0x5a6e8a), snow = M(0xf4f8ff, 0.6); for (let i = 0; i < 16; i++) { const x = P.x0 - 40 + i * 30, s = 18 + R(i + 40) * 14; add(new THREE.Mesh(new THREE.ConeGeometry(s, s * 0.9, 7), mm), x, s * 0.45, -85, false); add(new THREE.Mesh(new THREE.ConeGeometry(s * 0.32, s * 0.29, 7), snow), x, s * 0.9 - s * 0.145 + 0.1, -85 + 0.5, false); }
  }
  if (P.env === 'canyon') {
    const rk = [M(0xa44a2a), M(0xc0643a), M(0x8a3a22)], bands = M(0xd88a5a);
    for (let i = 0; i < 26; i++) { const x = P.x0 - 30 + i * 17 + R(i) * 8, z = -18 - R(i + 1) * 30, w = 6 + R(i + 2) * 10, h = 5 + R(i + 3) * 8; add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), rk[i % 3]), x, h / 2, z); add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, h * 0.35, 5), rk[(i + 1) % 3]), x + 0.5, h + h * 0.17, z); add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.25, 6.02), bands), x, h * 0.6, z); }
    for (let i = 0; i < 50; i++) { const x = P.x0 - 25 + i * 8.5 + R(i + 5) * 4, z = -4 - R(i + 6) * 10; let y = 0; for (let k = 0; k < 3 + (i % 3); k++) { const r = 0.4 + R(i + k) * 0.25 - k * 0.05, hh = 0.6 + R(i + k + 3) * 0.5; add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, hh, 8), rk[(i + k) % 3]), x, y + hh / 2, z); y += hh; } }
    const cac = M(0x3e6a3a); for (let i = 0; i < 60; i++) { const x = P.x0 - 25 + i * 7.3 + R(i + 9) * 3, z = R(i + 10) > 0.6 ? 1.6 + R(i) * 1.5 : -1.8 - R(i + 11) * 6, s = 0.6 + R(i + 12) * 0.7;
      add(new THREE.Mesh(new THREE.CapsuleGeometry(0.1 * s, 1.0 * s, 4, 8), cac), x, 0.6 * s, z); const a1 = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.07 * s, 0.35 * s, 4, 8), cac), x + 0.18 * s, 0.75 * s, z); a1.rotation.z = -0.1; add(new THREE.Mesh(new THREE.CapsuleGeometry(0.07 * s, 0.3 * s, 4, 8), cac), x - 0.17 * s, 0.6 * s, z); }
    for (let i = 0; i < 90; i++) add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + R(i + 20) * 0.25, 0), rk[i % 3]), P.x0 - 25 + i * 4.4 + R(i + 21) * 3, 0.08, R(i + 22) > 0.5 ? 1.3 + R(i + 23) * 1.5 : -1.6 - R(i + 23) * 4);
    for (let i = 0; i < 40; i++) { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), M(0x7a6a4a)), P.x0 - 25 + i * 11 + R(i + 30) * 5, 0.2, -2.4 - R(i + 31) * 5); b.scale.set(1.2, 0.6, 1); }
  }
  if (P.env === 'prairie') {
    const bark = M(0x3a2a1e), lf = [M(0x5a6a2a), M(0x6e7a30)];
    for (let i = 0; i < 60; i++) { const x = P.x0 - 25 + i * 8 + R(i) * 4, z = -7 - R(i + 1) * 20, s = 0.8 + R(i + 2) * 0.8;
      const tr = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.11 * s, 2.0 * s, 6), bark), x, 1.0 * s, z); tr.rotation.z = (R(i + 3) - 0.5) * 0.3;
      const cn = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lf[i % 2]), x, 2.05 * s, z); cn.scale.set(1.7 * s, 0.32 * s, 1.2 * s); }
    const tuft = M(0xd2a44e); for (let i = 0; i < 260; i++) { const x = P.x0 - 25 + i * 1.7 + R(i + 9) * 1.5, fg = R(i + 10) > 0.55, z = fg ? 1.3 + R(i + 11) * 2 : -1.6 - R(i + 11) * 5, s = 0.25 + R(i + 12) * 0.35;
      for (let k = 0; k < 3; k++) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.06 * s * 3, 0.9 * s * 2, 4), tuft), x + (k - 1) * 0.08, 0.45 * s * 2 * 0.9, z + (k % 2) * 0.06); c.rotation.z = (k - 1) * 0.25; } }
    for (let i = 0; i < 10; i++) { const wx = P.x0 + 15 + i * 45, wz = -14; add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 6, 6), M(0x2a2a2e, 0.5)), wx, 3, wz); const hub = new THREE.Group(); hub.position.set(wx + 0.3, 6, wz); g.add(hub); for (let b = 0; b < 12; b++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.18), M(0x8a8a90, 0.5)); bl.position.y = 0.65; const p = new THREE.Group(); p.rotation.x = b / 12 * Math.PI * 2; p.add(bl); hub.add(p); } hub.rotation.y = Math.PI / 2; (P.mills = P.mills || []).push(hub); }
    for (let i = 0; i < 40; i++) { const x = P.x0 - 25 + i * 12; add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 6), M(0x4a3424)), x, 2.5, -9); add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.08), M(0x4a3424)), x, 4.6, -9); }
    for (let i = 0; i < 30; i++) { const hb = add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 16), M(0xd8b060, 0.95, false)), P.x0 - 10 + i * 15 + R(i + 50) * 6, 0.55, -3.2 - R(i + 51) * 6); hb.rotation.z = Math.PI / 2; }
  }
  const hillM = std(new THREE.Color(P.sky[0]).lerp(new THREE.Color(P.ink), 0.45).getHex(), 1, 0, { flatShading: true });
  for (let i = 0; i < 18; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillM); h.scale.set(25 + R(i + 30) * 25, 5 + R(i + 31) * 7, 10); h.position.set(P.x0 - 40 + i * 26, 0, -70 - R(i + 32) * 15); g.add(h); }
}
PANELS.forEach(makeStrip);
// discipline's obstacles: wooden fence (vault) and a fallen log (jump); the rock at the end
{ const g = DIS.g; const wood = M(0x6a4a2e), wood2 = M(0x8a6440);
  DIS.fenceParts = []; for (const z of [-1.3, -0.65, 0, 0.65, 1.3]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), wood); p.position.set(DIS.fence, 0.5, z); p.castShadow = true; g.add(p); DIS.fenceParts.push(p); }
  for (const y of [0.4, 0.75]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 2.8), wood2); r.position.set(DIS.fence, y, 0); r.castShadow = true; g.add(r); DIS.fenceParts.push(r); }
  const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 3.0, 12), M(0x5a3d26)); lg.rotation.x = Math.PI / 2; lg.position.set(DIS.log, 0.22, -0.1); lg.castShadow = true; g.add(lg);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.4, 5), M(0x5a3d26)); b.position.set(DIS.log + (i - 2.5) * 0.12, 0.42, -0.9 + i * 0.35); b.rotation.z = (i % 2 ? 1 : -1) * 0.6; g.add(b); }
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.55, 18), M(0xd8b060, 0.95, false)); bale.rotation.x = Math.PI / 2; bale.position.set(SADX, 0.3, -0.55); bale.castShadow = bale.receiveShadow = true; g.add(bale);
  for (const dz of [-0.14, 0.14]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.012, 4, 24), M(0x6a3a1a)); b.position.set(SADX, 0.3, -0.55 + dz); g.add(b); } }
const TUCK = { lean: 0.5, head: 0.2, L: [2.0, -2.3, 0.15], R: [2.0, -2.3, 0.15], aL: [1.2, 0.2, 0.2, 0], aR: [1.2, 0.2, 0.2, 0] };
const RIDE = t => ({ lean: 0.05 + 0.06 * Math.sin(t * 10), head: -0.1, py: 0, L: [0.75, -1.0, 0.45], R: [0.75, -1.0, 0.45], aL: [1.15, 0.25, 0.3, 0], aR: [0.15 + 0.15 * Math.sin(t * 9), 2.6, 0.1, 0.3 + 0.3 * Math.sin(t * 9)] });
const GRAB = { lean: 0.6, head: -0.2, py: -0.08, L: [0.7, -0.9, 0.15], R: [0.2, -0.5, 0.15], aL: [1.4, 0.6, 0.2, 0], aR: [0.4, 0.2, 0.3, 0] };
const CARRY = p => ({ ...p, aL: [1.1, 0.5, 0.3, 0] });

// ---------- runners ----------
PANELS.forEach(P => { P.ch = makeChar(P === DIS); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); P.ch.acc = P.name; });
function tiltBack(ch, pos, b, dir) { orient(ch, [dir * Math.cos(b), Math.sin(b), 0], [-dir * Math.sin(b), Math.cos(b), 0]); ch.root.position.set(...pos); }
function placeRunner(P, t) {
  const ch = P.ch; ch.tag = null; P.say = null; ch.grey = 0; ch.hidden = false; ch.root.visible = true; ch.root.quaternion.identity(); ch.cape = 0;
  const rx = at(P.rx, t), ph = at(P.rph, t), v = at(P.rv, t);
  if (P === MOT) {
    if (t >= P.outT + 0.05) { ch.hidden = true; return; }
    if (t < TM0) { const p = runPose(ph, clamp(v / 10)); if (t > D1 && t < 8.5) p.lean = 0.42; applyPose(ch, p); standAt(ch, [rx, 0.02, 0], [1, 0, 0]);
      if (t > 5.3 && t < 7.8) P.say = ["LET'S GOOO!", '#bfe2ff', prog(t, 5.3, 5.45)]; return; }
    if (t < TM1) { const tired = prog(t, TM0, TM1); applyPose(ch, mixPose(runPose(ph, 0.5, 1), KNEES, ease(prog(t, TM1 - 0.35, TM1)))); standAt(ch, [rx, 0.02, 0], [1, 0, 0]); P.say = ['I NEED A BREAK...', '#bfe2ff', prog(t, 10.6, 10.75)]; return; }
    const pant = 0.05 * Math.sin(t * 14); applyPose(ch, { ...KNEES, lean: KNEES.lean + pant }); standAt(ch, [rx, 0.02, 0], [1, 0, 0]); P.say = ['I NEED A BREAK...', '#bfe2ff', 1]; return; }
  if (P === EGO) {
    if (t < 17.6) { applyPose(ch, runPose(ph, clamp(v / 9))); standAt(ch, [rx, 0.02, 0], [1, 0, 0]); return; }
    if (t < TE) { const u = ease(prog(t, 17.6, 17.9)); applyPose(ch, runPose(ph, 1)); standAt(ch, [rx, 0.02, 0], [1, 0, 0]); ch.neck.rotation.y = Math.PI * 0.6 * u; P.say = ["I'M NOT RUNNING FROM A COW.", '#e3c6ff', prog(t, 17.7, 17.85)]; return; }
    if (t < P.outT) { const u = ease(prog(t, TE, TE + 0.25)); applyPose(ch, mixPose(STAND, CAPE(t), u)); standAt(ch, [rx, 0.02, 0], [Math.cos(Math.PI * u), 0, Math.sin(Math.PI * u) * 0.25]); ch.cape = u; P.say = ['OLÉ!', '#e3c6ff', prog(t, TE + 0.2, TE + 0.3)]; return; }
    const d = t - P.outT; if (d > 1.4) { ch.hidden = true; return; }
    applyPose(ch, FLAIL); const sp = d * 11; orient(ch, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]); ch.root.position.set(rx + 2.4 * d, 0.4 + 9 * d - 3.5 * d * d, -0.1); ch.grey = clamp(d / 0.6); return; }
  // DISCIPLINE
  const tired = prog(t, 27, 32.4) * (t < D2 ? 1 : 0);
  if (t < TJ) { let p = runPose(ph, clamp(v / 9), tired); if (t >= D2 && t < 34.2) p.lean = 0.45;
    if (t >= 34.2) { p = mixPose(p, GRAB, Math.sin(Math.PI * prog(t, 34.2, 34.75))); if (t > TG) p = CARRY(p); }
    if (t > TS) p = mixPose(p, { ...STAND, lean: -0.1, aL: [1.1, 0.5, 0.3, 0] }, ease(prog(t, TS + 0.15, TJ)) * 0.6);
    const yf = arc(t, 9.0, 0.32, 0.75); if (yf > 0) p = mixPose(p, VAULT, Math.sin(Math.PI * prog(t, 8.68, 9.32)));
    const yl = arc(t, 17.5, 0.3, 0.6); if (yl > 0) p = mixPose(p, JUMP, Math.sin(Math.PI * prog(t, 17.2, 17.8)));
    applyPose(ch, p); standAt(ch, [rx, 0.02 + yf + yl, 0], [1, 0, 0]);
    if (t > 23.8 && t < 26.6) P.say = ['IN. OUT. IN. OUT.', '#ffb0b8', prog(t, 23.8, 23.95)];
    if (t > 29.6 && t < 32.6) P.say = ['ONE MORE STEP.', '#ffb0b8', prog(t, 29.6, 29.75)]; return; }
  if (t < TL) { const u = prog(t, TJ, TL); const b = 2 * Math.PI * ease(prog(u, 0.05, 0.85)); applyPose(ch, mixPose(mixPose(JUMP, TUCK, Math.sin(Math.PI * clamp(u * 1.3))), RIDE(t), ease(prog(u, 0.75, 1))));
    const cy = lerp(0.49, seatY(TL) + 0.02, ease(u)) + 1.5 * Math.sin(Math.PI * u); const ux = -Math.sin(b), uy = Math.cos(b);
    orient(ch, [Math.cos(b), Math.sin(b), 0], [ux, uy, 0]); ch.root.position.set(rx - 0.47 * ux, cy - 0.47 * uy, 0); return; }
  applyPose(ch, RIDE(t)); orient(ch, [1, 0, 0]); pelvisAt(ch, [rx, seatY(t) + 0.02 + 0.03 * Math.max(0, Math.sin(t * 20)), 0]);
}
// accessories + cape (drawn inside drawSticks via the EXTRA hook)
window.EXTRA = (c, P2, r, k, ol) => { const H0 = P2.head; octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol;
  if (c.acc === 'MOTIVATION' || c.acc === 'DISCIPLINE') { const col = c.grey > 0.5 ? '#7a7d84' : c.acc === 'MOTIVATION' ? '#3aa8ff' : '#ff2a3d';
    octx.fillStyle = col; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.4, Math.PI * 1.08, Math.PI * 1.92); octx.arc(H0.x, H0.y, r * 0.72, Math.PI * 1.92, Math.PI * 1.08, true); octx.closePath(); octx.fill(); octx.stroke();
    if (c.acc === 'DISCIPLINE') { const fl = Math.sin(T_ * 14) * 0.1; const bx = H0.x - r * 0.9, by = H0.y - r * 0.55; octx.beginPath(); octx.moveTo(bx, by); octx.quadraticCurveTo(bx - r * 0.8, by + r * (0.1 + fl), bx - r * 1.5, by + r * (0.35 + fl * 2)); octx.lineTo(bx - r * 1.35, by + r * (0.5 + fl * 2)); octx.quadraticCurveTo(bx - r * 0.7, by + r * (0.35 + fl), bx, by + r * 0.18); octx.closePath(); octx.fill(); octx.stroke(); }
    for (const s of ['L', 'R']) { const h = P2['h' + s], e = P2['e' + s]; const mx = lerp(e.x, h.x, 0.7), my = lerp(e.y, h.y, 0.7); octx.beginPath(); octx.arc(mx, my, r * 0.26, 0, 7); octx.fill(); octx.stroke(); } }
  if (c.acc === 'EGO') { octx.fillStyle = '#0a0a0c'; octx.beginPath(); octx.roundRect(H0.x - r * 0.15, H0.y - r * 0.28, r * 1.05, r * 0.32, r * 0.12); octx.fill(); octx.fillStyle = 'rgba(180,110,255,.6)'; octx.fillRect(H0.x + r * 0.1, H0.y - r * 0.22, r * 0.3, r * 0.08);
    octx.strokeStyle = '#f2c230'; octx.lineWidth = Math.max(2, ol * 0.8); octx.beginPath(); octx.moveTo(P2.neck.x - r * 0.45, P2.neck.y); octx.quadraticCurveTo(lerp(P2.neck.x, P2.pel.x, 0.25), lerp(P2.neck.y, P2.pel.y, 0.3), P2.neck.x + r * 0.45, P2.neck.y); octx.stroke(); }
  if (c.cape > 0) { const a = P2.hL, b = P2.hR; const sway = Math.sin(T_ * 8) * 0.15; octx.globalAlpha *= c.cape; octx.fillStyle = '#d81e30'; octx.strokeStyle = DARK; octx.lineWidth = ol;
    octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.quadraticCurveTo(b.x + r * (0.6 + sway), b.y + r * 2.2, b.x + r * (0.2 + sway), b.y + r * 3.6); octx.quadraticCurveTo((a.x + b.x) / 2, b.y + r * (3.9 + sway), a.x - r * 0.4, a.y + r * 3.2); octx.closePath(); octx.fill(); octx.stroke();
    octx.strokeStyle = 'rgba(0,0,0,.25)'; octx.beginPath(); octx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); octx.lineTo((a.x + b.x) / 2 + r * 0.2, b.y + r * 3.3); octx.stroke(); }
  octx.restore(); };
let T_ = 0;

// ---------- the bull (2D, from projected 3D points) ----------
const FURP = Array.from({ length: 120 }, (_, i) => [rnd(i + 3), 0.08 + rnd(i + 17) * 0.8, rnd(i + 31)]);
function drawBull(B, t, haze = 0, hz = '#c9a46a') {
  const ph = B.ph, run = B.mode !== 'stand', s = Math.sin(ph), c = Math.cos(ph); const z = B.z;
  const W2 = (lx, ly) => scrW(B.x + lx, B.y + ly, z); const P2 = p => { const q = W2(p[0], p[1]); return [q.x, q.y]; };
  const pc = W2(0, 0.8); const k = kAt(pc); if (k < 4) return; const ol = Math.max(2.5, 0.02 * k);
  const FUR = mixHex('#3a2218', hz, haze), FUR2 = mixHex('#24140e', hz, haze), LIT = mixHex('#7a4a30', hz, haze), BEL = mixHex('#1c100a', hz, haze), HORN = mixHex('#efe2c4', hz, haze * 0.8), HOOF = mixHex('#120a06', hz, haze);
  const bob = run ? 0.05 * Math.sin(2 * ph) : 0.01 * Math.sin(t * 5); const toss = B.toss || 0;
  const Hh = [-0.8, 1.22 + bob + 0.03 * s], Mm = [0, 1.28 + bob], Ss = [0.55, 1.5 + bob - 0.03 * s];
  const quad = (a, b, cc, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * cc[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * cc[1]];
  const depth = u => 0.6 + 0.12 * Math.exp(-Math.pow((u - 0.45) / 0.3, 2)) + 0.22 * Math.exp(-Math.pow((u - 0.92) / 0.15, 2));
  const top = [], bot = []; for (let i = 0; i <= 18; i++) { const u = i / 18, p = quad(Hh, Mm, Ss, u); const hump = 0.12 * Math.exp(-Math.pow((u - 0.86) / 0.1, 2)); top.push([p[0], p[1] + hump]); bot.push([p[0] + 0.02 * (u - 0.5), p[1] - depth(u)]); }
  const headDrop = lerp(0.42, -0.1, toss); const F = [0.98, 1.22 - headDrop * 0.4], Mz = [1.42, 0.98 - headDrop + 0.3 * toss];
  const leg = (root, a, b, l1, l2, back) => { const e = [root[0] + l1 * Math.sin(a), root[1] - l1 * Math.cos(a)]; const a2 = back ? a + b : a - b; return [root, e, [e[0] + l2 * Math.sin(a2), e[1] - l2 * Math.cos(a2)]]; };
  const legs = []; for (const [far, off] of [[1, 0.5], [0, 0]]) { let fa, fb, ra, rb;
    if (run) { const pf = ph + off, pr = ph + off + 0.4; fa = 0.75 * Math.cos(pf); fb = 0.1 + 1.2 * Math.max(0, -Math.sin(pf)); ra = -0.7 * Math.cos(pr) + 0.05; rb = 0.4 + 0.8 * Math.max(0, Math.sin(pr)); if (B.mode === 'leap') { fa = 0.9; fb = 0.9; ra = -0.8; rb = 0.4; } }
    else { fa = far ? 0.05 : -0.03; fb = 0.05; ra = far ? -0.05 : 0.04; rb = 0.3; }
    legs.push({ far, F: leg([Ss[0] - 0.05, Ss[1] - 0.72], fa, fb, 0.42, 0.42, true), R: leg([Hh[0] + 0.1, Hh[1] - 0.45], ra, rb, 0.42, 0.45, false) }); }
  const shapes = [];
  const capsule = (pts, w0, w1, col, extra) => { const sp = pts.map(P2); const L = [], R = []; for (let i = 0; i < sp.length; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const ln = Math.hypot(dx, dy) || 1; dx /= ln; dy /= ln; const w = lerp(w0, w1, i / (sp.length - 1)) * k / 2; L.push([sp[i][0] - dy * w, sp[i][1] + dx * w]); R.push([sp[i][0] + dy * w, sp[i][1] - dx * w]); }
    const e = sp[sp.length - 1], st = sp[0], we = w1 * k / 2, ws = w0 * k / 2; const out = [...L]; const a1 = Math.atan2(L[L.length - 1][1] - e[1], L[L.length - 1][0] - e[0]); for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; out.push([e[0] + Math.cos(an) * we, e[1] + Math.sin(an) * we]); } out.push(...R.reverse());
    const a2 = Math.atan2(R[R.length - 1][1] - st[1], R[R.length - 1][0] - st[0]); for (let i = 1; i < 8; i++) { const an = a2 - Math.PI * i / 8; out.push([st[0] + Math.cos(an) * ws, st[1] + Math.sin(an) * ws]); } shapes.push({ pts: out, col, ...extra }); return out; };
  const legShapes = (lg, col) => { capsule([lg.R[0], lg.R[1]], 0.34, 0.15, col); capsule([lg.R[1], lg.R[2]], 0.13, 0.1, col); capsule([lg.F[0], lg.F[1]], 0.26, 0.14, col); capsule([lg.F[1], lg.F[2]], 0.12, 0.1, col); legs.hooves = legs.hooves || []; legs.hooves.push(lg.R[2], lg.F[2]); };
  const hornPts = (sg) => [[F[0] - 0.02, F[1] + 0.02], [F[0] - 0.18 + 0.05 * sg, F[1] + 0.22], [F[0] + 0.05 + 0.04 * sg, F[1] + 0.42 + 0.05 * toss]];
  legShapes(legs[0], FUR2); capsule(hornPts(-1), 0.09, 0.02, mixHex('#c8b894', hz, haze));
  const tb = [Hh[0] - 0.04, Hh[1] - 0.05], sw = run ? s : Math.sin(t * 2) * 0.4; const tail = [tb, [tb[0] - 0.22, tb[1] - 0.25 + 0.1 * sw], [tb[0] - 0.4 + 0.12 * sw, tb[1] - 0.5 + 0.12 * sw]]; capsule(tail, 0.05, 0.035, FUR);
  const body = [...top.map(P2), ...(() => { const o = []; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - Math.PI * i / 8; o.push(P2([Ss[0] + 0.1 + Math.cos(a) * 0.22, (Ss[1] + 0.06 - depth(1) / 2) + Math.sin(a) * depth(1) / 2])); } return o; })(), ...[...bot].reverse().map(P2), ...(() => { const o = []; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 - Math.PI * i / 8; o.push(P2([Hh[0] + Math.cos(a) * 0.16, (Hh[1] - depth(0) / 2) + Math.sin(a) * depth(0) / 2])); } return o; })()];
  shapes.push({ pts: body, col: FUR, body: true });
  // neck + head (tapered, lowered to charge)
  capsule([[Ss[0] + 0.15, Ss[1] - 0.25], [lerp(Ss[0], F[0], 0.6), lerp(Ss[1] - 0.25, F[1], 0.5)], F], 0.62, 0.36, FUR);
  capsule([F, [(F[0] + Mz[0]) / 2, (F[1] + Mz[1]) / 2], Mz], 0.36, 0.26, FUR, { head: true });
  legShapes(legs[1], FUR); capsule(hornPts(1), 0.1, 0.022, HORN, { horn: true });
  // ---- draw ----
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  const sh = W2(0, -B.y); octx.save(); octx.globalAlpha = 0.4 * (1 - clamp(B.y / 1.2)) * (1 - haze * 0.6); octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(sh.x, sh.y, 1.1 * k, 0.09 * k, 0, 0, 7); octx.fill(); octx.restore();
  octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2; for (const sp of shapes) { poly(sp.pts); octx.fill(); octx.stroke(); }
  for (const sp of shapes) { poly(sp.pts); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sp.col; octx.fill();
    if (sp.body) { octx.save(); poly(sp.pts); octx.clip();
      // belly shadow, back rim light, fur strokes, muscle lines
      octx.fillStyle = BEL; octx.globalAlpha = 0.7; octx.beginPath(); const bb = bot.map(P2); octx.moveTo(...bb[0]); for (const q of bb) octx.lineTo(...q); for (let i = bb.length - 1; i >= 0; i--) { const q = P2([bot[i][0], bot[i][1] + depth(i / 18) * 0.38]); octx.lineTo(...q); } octx.fill(); octx.globalAlpha = 1;
      octx.strokeStyle = LIT; octx.lineWidth = 0.07 * k; octx.globalAlpha = 0.65; octx.beginPath(); top.forEach((p, i) => { const q = P2([p[0], p[1] - 0.06]); i ? octx.lineTo(...q) : octx.moveTo(...q); }); octx.stroke(); octx.globalAlpha = 1;
      octx.lineWidth = Math.max(1, 0.012 * k); for (const [u, v, r] of FURP) { const p = quad(Hh, Mm, Ss, u); const q = W2(p[0], p[1] - v * depth(u)); octx.strokeStyle = r > 0.5 ? LIT : FUR2; octx.globalAlpha = 0.55; octx.beginPath(); octx.moveTo(q.x, q.y); octx.lineTo(q.x - 0.05 * k, q.y + 0.03 * k); octx.stroke(); } octx.globalAlpha = 1;
      octx.strokeStyle = 'rgba(0,0,0,.45)'; octx.lineWidth = 0.018 * k; const ln = (a, b, cc) => { const A = P2(a), Bq = P2(b), C = P2(cc); octx.beginPath(); octx.moveTo(...A); octx.quadraticCurveTo(...Bq, ...C); octx.stroke(); };
      ln([Ss[0] - 0.2, Ss[1] - 0.1], [Ss[0] - 0.35, Ss[1] - 0.5], [Ss[0] - 0.05, Ss[1] - 0.8]); ln([Hh[0] + 0.35, Hh[1] - 0.05], [Hh[0] + 0.5, Hh[1] - 0.4], [Hh[0] + 0.25, Hh[1] - 0.62]);
      for (const x of [-0.25, -0.1, 0.05]) ln([x, 1.15 + bob], [x + 0.04, 0.95 + bob], [x - 0.02, 0.78 + bob]);
      octx.restore(); }
    if (sp.head) { octx.save(); poly(sp.pts); octx.clip(); octx.fillStyle = mixHex('#120a06', hz, haze); const mq = P2([Mz[0] - 0.02, Mz[1] + 0.02]); octx.beginPath(); octx.arc(mq[0], mq[1], 0.17 * k, 0, 7); octx.fill();
      octx.strokeStyle = LIT; octx.globalAlpha = 0.5; octx.lineWidth = 0.03 * k; const f0 = P2([F[0] + 0.05, F[1] + 0.1]), f1 = P2([Mz[0] - 0.12, Mz[1] + 0.1]); octx.beginPath(); octx.moveTo(...f0); octx.lineTo(...f1); octx.stroke(); octx.restore(); }
    if (sp.horn) { octx.save(); poly(sp.pts); octx.clip(); const tip = P2(hornPts(1)[2]); const gr = octx.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 0.18 * k); gr.addColorStop(0, '#2a1a10'); gr.addColorStop(1, 'rgba(42,26,16,0)'); octx.fillStyle = gr; octx.fillRect(tip[0] - k, tip[1] - k, 2 * k, 2 * k); octx.restore(); } }
  // hooves
  for (const hq of legs.hooves) { const q = P2(hq); octx.fillStyle = HOOF; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.roundRect(q[0] - 0.07 * k, q[1] - 0.06 * k, 0.15 * k, 0.09 * k, 0.02 * k); octx.fill(); octx.stroke(); }
  // ear, eye (red glow), nostril, nose ring
  const er = P2([F[0] - 0.14, F[1] + 0.02]); octx.fillStyle = FUR2; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.ellipse(er[0], er[1], 0.11 * k, 0.05 * k, 0.5, 0, 7); octx.fill(); octx.stroke();
  const ey = P2([F[0] + 0.12, F[1] - 0.08 + 0.1 * toss]); octx.fillStyle = haze > 0.5 ? mixHex('#ff4a3a', hz, haze) : '#ff3a2a'; octx.shadowColor = 'rgba(255,40,30,.95)'; octx.shadowBlur = haze > 0.5 ? 0 : 0.12 * k; octx.beginPath(); octx.ellipse(ey[0], ey[1], 0.045 * k, 0.03 * k, -0.3, 0, 7); octx.fill(); octx.shadowBlur = 0;
  octx.fillStyle = '#0a0a0a'; octx.beginPath(); octx.arc(ey[0] + 0.012 * k, ey[1], 0.015 * k, 0, 7); octx.fill();
  octx.strokeStyle = DARK; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(ey[0] - 0.06 * k, ey[1] - 0.05 * k); octx.lineTo(ey[0] + 0.06 * k, ey[1] - 0.02 * k); octx.stroke();   // angry brow
  const ns = P2([Mz[0] + 0.02, Mz[1] - 0.02]); octx.fillStyle = '#050505'; octx.beginPath(); octx.ellipse(ns[0], ns[1], 0.035 * k, 0.025 * k, 0.4, 0, 7); octx.fill();
  if (haze < 0.6) { octx.strokeStyle = '#f2c230'; octx.lineWidth = Math.max(2, 0.025 * k); octx.beginPath(); octx.arc(ns[0] - 0.01 * k, ns[1] + 0.06 * k, 0.07 * k, -0.4, Math.PI + 0.4); octx.stroke(); }
  // snort steam
  if (haze < 0.6 && run) { for (let i = 0; i < 4; i++) { const p = (t * 1.8 + i / 4 + (B.seed || 0)) % 1; const q = W2(Mz[0] + 0.05 - p * 0.9, Mz[1] - 0.05 + p * 0.25); octx.globalAlpha = 0.55 * (1 - p); octx.fillStyle = '#f4f0ea'; octx.beginPath(); octx.arc(q.x, q.y, (0.04 + 0.12 * p) * k, 0, 7); octx.fill(); } octx.globalAlpha = 1; }
  octx.restore();
}

// ---------- herds ----------
const FOLLOW = [[-2.6, -1.3, 0.5], [-4.4, -0.5, 0.42], [-3.4, -2.5, 0.68], [-6.0, -1.8, 0.72]];
function bullsFor(P, t) {
  const lead = { x: lin(P, t), y: 0, z: -0.15, ph: (lin(P, t) - P.x0) * 2 * Math.PI / 3.4, mode: 'run', seed: 0, toss: 0 };
  if (P === EGO) lead.toss = clamp(1 - Math.abs(t - P.outT - 0.1) / 0.35);
  const list = [lead, ...FOLLOW.map(([dx, z, h], i) => ({ x: lin(P, t) + dx, y: 0, z, ph: (lin(P, t) + dx) * 2 * Math.PI / 3.4 + i, mode: 'run', haze: h, seed: i * 0.3 }))];
  if (P === DIS) list.forEach(b => { const tl = bullT(DIS, DIS.log - 0.2) + (lin(P, t) - b.x) / V; const y = arc(t, tl, 0.32, 0.55); if (y > 0) { b.y = y; b.mode = 'leap'; } });
  return list;
}
// final: a whole herd streaming past the rock
const HERD = Array.from({ length: 16 }, (_, i) => ({ off: 1.5 + i * 1.25 + rnd(i + 5) * 1.6, z: [-3.4, -2.4, -1.5, 1.6, 2.5, -2.9, -1.9, 2.0, -3.6, -1.2, 1.4, 2.8, -2.2, -1.6, 2.2, -2.8][i], seed: i }));
function finalBulls(t) {
  const P = DIS; const L = bullsFor(P, t)[0]; L.z = 0; L.lead = true;
  const out = [L]; HERD.forEach(h => { const x = lin(P, t) - h.off; const z = h.z; out.push({ x, y: 0, z, ph: x * 2 * Math.PI / 3.4 + h.seed, mode: 'run', haze: clamp(0.03 + (z < 0 ? -z * 0.08 : 0) + rnd(h.seed) * 0.08), seed: h.seed }); });
  return out;
}

// ---------- saddle (2D) ----------
function drawSaddle(x, y, z, ang = 0) {
  const c = Math.cos(ang), sn = Math.sin(ang); const Q = (lx, ly) => { const q = scrW(x + lx * c - ly * sn, y + lx * sn + ly * c, z); return [q.x, q.y]; };
  const k = kAt(scrW(x, y, z)); const ol = Math.max(2.5, 0.02 * k); octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = ol;
  const shape = (pts, fill) => { octx.beginPath(); pts.forEach((p, i) => { const q = Q(...p); i ? octx.lineTo(...q) : octx.moveTo(...q); }); octx.closePath(); octx.fillStyle = fill; octx.fill(); octx.stroke(); };
  shape([[-0.36, -0.02], [0.34, -0.02], [0.32, -0.26], [-0.34, -0.26]], '#c81e2e');                       // blanket
  octx.save(); octx.strokeStyle = '#f4efe6'; octx.lineWidth = Math.max(2, 0.022 * k); octx.beginPath(); octx.moveTo(...Q(-0.33, -0.2)); octx.lineTo(...Q(0.31, -0.2)); octx.stroke(); octx.restore();
  shape([[-0.13, 0.0], [0.13, 0.0], [0.11, -0.34], [-0.1, -0.34]], '#7a4422');                             // fender
  const seat = []; for (let i = 0; i <= 12; i++) { const u = i / 12, xx = lerp(-0.3, 0.24, u); seat.push([xx, 0.02 + 0.13 * Math.pow(Math.abs(u - 0.45) / 0.55, 2.2)]); }
  shape([[-0.32, 0.2], ...seat, [0.25, 0.18], [0.3, 0.2], [0.31, 0.27], [0.25, 0.27], [0.22, 0.17], [0.3, -0.04], [-0.33, -0.04]], '#9a5a2c'); // seat + cantle + horn
  octx.save(); octx.strokeStyle = '#d89a5a'; octx.globalAlpha = 0.7; octx.lineWidth = Math.max(1.5, 0.014 * k); octx.beginPath(); octx.moveTo(...Q(-0.26, 0.11)); octx.quadraticCurveTo(...Q(-0.02, 0.0), ...Q(0.2, 0.09)); octx.stroke(); octx.restore();
  for (const [sx, sy] of [[-0.22, -0.01], [0.2, -0.01]]) { const q = Q(sx, sy); octx.fillStyle = '#e8c060'; octx.beginPath(); octx.arc(q[0], q[1], 0.025 * k, 0, 7); octx.fill(); octx.stroke(); }
  octx.lineWidth = Math.max(2, 0.018 * k); octx.beginPath(); octx.moveTo(...Q(0, -0.34)); octx.lineTo(...Q(0, -0.44)); octx.stroke();   // stirrup strap
  const st = Q(0, -0.48); octx.strokeStyle = '#c9ccd2'; octx.lineWidth = Math.max(2.5, 0.025 * k); octx.beginPath(); octx.ellipse(st[0], st[1], 0.06 * k, 0.04 * k, 0, 0, 7); octx.stroke();
  octx.restore(); }
const _hv = new THREE.Vector3();
function saddleState(t) {   // where the saddle is: on the bale, in the hand, flying, on the bull
  const B0 = [SADX, 0.68, -0.55];
  if (t < TG - 0.1) return { p: B0, a: 0 };
  DIS.ch.arms.L.hand.getWorldPosition(_hv); const H0 = [_hv.x + 0.05, _hv.y + 0.05, 0.05];
  if (t < TG + 0.05) return { p: B0.map((v, i) => lerp(v, H0[i], ease(prog(t, TG - 0.1, TG + 0.05)))), a: 0 };
  if (t < TJ) return { p: H0, a: -0.3 };
  const TT0 = TJ, TT1 = TJ + 0.55, Bx = lin(DIS, t) + SEAT_DX, By = seatY(t) - 0.02;
  if (t < TT1) { const u = prog(t, TT0, TT1); return { p: [lerp(H0[0], Bx, u), lerp(H0[1], By, u) + 1.0 * Math.sin(Math.PI * u), 0], a: -0.3 + 2 * Math.PI * ease(u) }; }
  return { p: [Bx, By, 0], a: 0, onBull: true };
}

// ---------- 2D atmosphere ----------
function dustKick(x, z, t, k = 1, seed = 0, col = '#d9b77a') { octx.save(); for (let i = 0; i < 6; i++) { const ph = (t * 2.4 + i / 6 + seed) % 1; const q = scrW(x - ph * 1.4, 0.05 + ph * 0.35, z + (rnd(i + seed * 9) - 0.5) * 0.4);
  octx.globalAlpha = k * 0.35 * (1 - ph); octx.fillStyle = col; octx.beginPath(); octx.arc(q.x, q.y, (0.05 + 0.15 * ph) * kAt(q), 0, 7); octx.fill(); } octx.restore(); }
function dustWall(x, t, col, a = 1) { octx.save(); for (let i = 0; i < 26; i++) { const ph = (t * 0.9 + rnd(i)) % 1; const q = scrW(x - 0.6 - rnd(i + 3) * 6.5 - ph * 1.2, 0.2 + rnd(i + 4) * 1.6 + ph * 0.6, -0.6 - rnd(i + 5) * 2.2);
  octx.globalAlpha = a * 0.32 * Math.sin(ph * Math.PI); octx.fillStyle = col; octx.beginPath(); octx.arc(q.x, q.y, (0.35 + 0.5 * rnd(i + 6) + 0.4 * ph) * kAt(q), 0, 7); octx.fill(); } octx.restore(); }
function dustCloud(x, t, t0, col) { const d = t - t0; if (d < 0 || d > 1.8) return; octx.save(); for (let i = 0; i < 20; i++) { const a = rnd(i + 2) * Math.PI * 2, r = (0.2 + 0.9 * rnd(i + 5)) * easeOut(d / 0.6); const q = scrW(x + Math.cos(a) * r, 0.4 + Math.abs(Math.sin(a)) * r * 0.7, Math.sin(a) * 0.2);
  octx.globalAlpha = 0.9 * (1 - prog(d, 0.7, 1.8)); octx.fillStyle = i % 3 ? col : mixHex(col, '#ffffff', 0.3); octx.strokeStyle = 'rgba(10,12,16,.5)'; octx.lineWidth = 3; octx.beginPath(); octx.arc(q.x, q.y, (0.25 + 0.22 * rnd(i + 8)) * kAt(q) * (0.6 + 0.6 * easeOut(d / 0.5)), 0, 7); octx.fill(); octx.stroke(); } octx.restore(); }
function fgGrass(P, t, camX, y0, hh) { const ink = P.ink; octx.save(); octx.beginPath(); octx.rect(0, y0, W, hh); octx.clip(); octx.lineCap = 'round';
  const j0 = Math.floor((camX - 7) / 0.16), j1 = Math.ceil((camX + 7) / 0.16);
  for (let j = j0; j < j1; j++) { if (rnd(j * 1.37) > 0.55) continue; const x = j * 0.16 + rnd(j + 0.5) * 0.12, z = 1.55 + rnd(j + 2.2) * 1.0, h = 0.18 + rnd(j + 3.1) * 0.42; const b = scrW(x, 0, z), tp = scrW(x + 0.06 * Math.sin(t * 2 + j) + (rnd(j + 7) - 0.5) * 0.15, h, z); const k = kAt(b);
    octx.strokeStyle = ink; octx.globalAlpha = 0.92; octx.lineWidth = Math.max(2, 0.025 * k); octx.beginPath(); octx.moveTo(b.x, b.y); octx.quadraticCurveTo(b.x, (b.y + tp.y) / 2, tp.x, tp.y); octx.stroke();
    if (rnd(j + 9) > 0.92 && P.env === 'meadow') { octx.fillStyle = ['#ffd23a', '#fff6d0', '#ff7eb6'][j % 3]; octx.beginPath(); octx.arc(tp.x, tp.y, 0.035 * k, 0, 7); octx.fill(); }
    if (rnd(j + 9) > 0.95 && P.env === 'canyon') { octx.fillStyle = ink; octx.beginPath(); octx.ellipse(b.x, b.y, 0.12 * k, 0.06 * k, 0, Math.PI, 0); octx.fill(); } }
  octx.restore(); }
function motes(t, y0, hh, col, n = 30) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ph = (t * (0.05 + rnd(i) * 0.08) + rnd(i + 9)) % 1; const x = ((rnd(i + 3) + ph * 0.3) % 1) * W, y = y0 + (rnd(i + 5) * 0.9 + 0.05 * Math.sin(t + i)) * hh;
  octx.globalAlpha = 0.5 * Math.sin(ph * Math.PI); octx.fillStyle = col; octx.beginPath(); octx.arc(x, y, 1.5 + 2.5 * rnd(i + 7), 0, 7); octx.fill(); } octx.restore(); }
function rays(y0, hh, col, sx = 0.75, a = 0.16) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x0 = W * sx, ang = 1.9 + i * 0.13; const gr = octx.createLinearGradient(x0, y0, x0 + Math.cos(ang) * hh * 1.4, y0 + Math.sin(ang) * hh * 1.4); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  octx.globalAlpha = a * (0.6 + 0.4 * Math.sin(i * 2.1)); octx.fillStyle = gr; octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x0 + Math.cos(ang - 0.04) * hh * 1.6, y0 + Math.sin(ang - 0.04) * hh * 1.6); octx.lineTo(x0 + Math.cos(ang + 0.04) * hh * 1.6, y0 + Math.sin(ang + 0.04) * hh * 1.6); octx.fill(); } octx.restore(); }
function speedLines(t, k, y0, hh, col) { if (k <= 0) return; octx.save(); octx.globalAlpha = 0.3 * k; octx.strokeStyle = col; octx.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = y0 + 40 + rnd(i) * (hh - 80), x = W - ((t * 2600 + rnd(i + 4) * W * 2) % (W * 1.6)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 120 + rnd(i + 3) * 160, y); octx.stroke(); } octx.restore(); }
// fence debris (bulls smash through)
function fenceSmash(t) { const t0 = bullT(DIS, DIS.fence - 1.4), d = t - t0; DIS.fenceParts.forEach(p => p.visible = d < 0); if (d < 0 || d > 2) return;
  octx.save(); for (let i = 0; i < 12; i++) { const vx = 2 + rnd(i) * 4, vy = 2 + rnd(i + 1) * 3.5; const x = DIS.fence + vx * d, y = 0.6 + vy * d - 4.9 * d * d; if (y < 0) continue; const q = scrW(x, y, (rnd(i + 2) - 0.5) * 2.4); const k = kAt(q);
    octx.save(); octx.translate(q.x, q.y); octx.rotate(d * (6 + i)); octx.fillStyle = '#8a6440'; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.fillRect(-0.25 * k, -0.04 * k, 0.5 * k, 0.08 * k); octx.strokeRect(-0.25 * k, -0.04 * k, 0.5 * k, 0.08 * k); octx.restore(); } octx.restore(); }
function shoe(P, t) { const u = prog(t, P.outT + 0.1, P.outT + 1.2); if (u <= 0 || u >= 1) return; const x0 = at(P.rx, P.outT); const q = scrW(x0 + 2.2 * u, Math.max(0.05, 0.5 + 2.8 * u - 3.2 * u * u), 0.4); const k = kAt(q);
  octx.save(); octx.translate(q.x, q.y); octx.rotate(u * 10); octx.lineWidth = Math.max(3, 0.02 * k); octx.strokeStyle = DARK; octx.fillStyle = '#f6f7fa'; octx.beginPath(); octx.roundRect(-0.12 * k, -0.035 * k, 0.24 * k, 0.07 * k, 0.03 * k); octx.fill(); octx.stroke(); octx.beginPath(); octx.roundRect(-0.12 * k, -0.09 * k, 0.11 * k, 0.07 * k, 0.03 * k); octx.fill(); octx.stroke(); octx.fillStyle = MOT.col; octx.fillRect(-0.06 * k, -0.02 * k, 0.12 * k, 0.018 * k); octx.restore(); }
function twinkle(P, t) { const d = t - P.outT - 1.1; if (d < 0 || d > 0.8) return; const x0 = at(P.rx, P.outT); const q = scrW(x0 + 2.6, 3.0, -0.1); const s = Math.sin(Math.PI * d / 0.8) * 40; octx.save(); octx.fillStyle = '#fff'; octx.shadowColor = '#fff'; octx.shadowBlur = 20; octx.translate(q.x, Math.max(q.y, OFFY + 60)); octx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, r = i % 2 ? s * 0.25 : s; octx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } octx.fill(); octx.restore(); }

// ---------- panel frame ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.outT + 0.3, gq = clamp((t - P.outT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq + 0.25 * prog(t, 30.5, 32.6); octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col); text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.8)', 1, 1, 'left', 'rgba(0,0,0,.9)'); octx.restore();
  const m = Math.max(0, Math.round(at(P.rx, Math.min(t, P.outT)) - P.x0 - 2.6));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.85)', 6, 1, 'right', 'rgba(0,0,0,.9)');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out && P.stamp) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 150, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; const w = octx.measureText(P.stamp).width + 60; octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -36, w, 72, 10); octx.stroke();
    octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) { if (alpha <= 0) return; const c = col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }

// ---------- render passes ----------
function setWorld(P, t, full) {
  PANELS.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P && !Q.ch.hidden; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = full ? 0.012 : (P.env === 'meadow' ? 0.013 : 0.018);
  key.color.setHex(P.sun); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); hemi.groundColor.set(0x3a2a14);
  const out = t >= P.outT + 0.3; key.intensity = 2.5 * (out ? 0.8 : 1); hemi.intensity = 0.8; rim.color.setHex(P.hex); rim.intensity = out ? 0.3 : 0.9; rim.distance = 2.5;
  if (P.mills) P.mills.forEach((m, i) => m.children.forEach(() => 0) || (m.rotation.x = t * 1.5 + i));
}
const lookFor = (P, t) => { const tt = Math.min(t, P.outT + 0.4); return (at(P.rx, tt) + lin(P, tt)) / 2 + 0.6; };
function renderPanel(i, P, t, offY, hh) {
  setWorld(P, t, false); const mx = lookFor(P, t); const tt = Math.min(t, P.outT); const gp = at(P.rx, tt) - lin(P, tt);
  const cam = { cp: [mx, 1.05, 5.2 + 0.42 * gp], look: [mx, 0.9, 0], fov: 28 };
  key.position.set(mx + 10, 6, -12); key.target.position.set(mx, 0, 0); rim.position.set(at(P.rx, t) - 0.6, 1.2, 1.0);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.08 * pulse(t, P.outT, 0.3) + 0.012; const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY; T_ = t;
  rays(offY, hh, P.env === 'canyon' ? 'rgba(255,170,140,1)' : 'rgba(255,230,180,1)', P.env === 'canyon' ? 0.25 : 0.75);
  const bulls = bullsFor(P, t); const hz = P.haze;
  bulls.slice(1).sort((a, b) => a.z - b.z).forEach(b => drawBull(b, t, b.haze, hz));
  dustWall(bulls[0].x, t, hz);
  if (P === DIS) fenceSmash(t);
  dustKick(bulls[0].x - 0.6, 0, t, 1.4, i + 3, hz);
  const hit = t >= P.outT;
  if (!hit) dustKick(at(P.rx, t), 0, t, 1, i, hz);
  if (P === MOT && hit) { drawBull(bulls[0], t, 0, hz); dustCloud(at(P.rx, P.outT) - 0.3, t, P.outT, hz); shoe(P, t); }
  else if (P === EGO && hit) { drawBull(bulls[0], t, 0, hz); drawSticks([P.ch], null, t); twinkle(P, t); }
  else { drawBull(bulls[0], t, 0, hz); drawSticks([P.ch], null, t); }
  fgGrass(P, t, mx, offY, hh); motes(t, offY, hh, P.env === 'meadow' ? '#fff6c8' : '#ffd8a0', 24);
  if (P.say && P.say[2] > 0 && !CLEAN && !P.ch.hidden) { const q = scr(P.ch.neck, 0, 0.2, 0); text(P.say[0], q.x - 50, q.y - 0.12 * kAt(q), 34, 900, P.say[1], 3, P.say[2], 'right', 'rgba(0,0,0,.95)'); }
  if (!hit) speedLines(t, (P === MOT && t > D1 && t < 8.5 ? 1 : 0.3), offY, hh, P.col);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function renderFinal(t) {
  const P = DIS; setWorld(P, t, true); P.ch.glowK = 0.8;
  const rx = at(P.rx, t); const m = lerp(rx - 1.7, lin(P, t) + 0.1, ease(prog(t, 34.9, 36.1)));
  const zoom = ease(prog(t, 36.3, 39.5)); const cam = { cp: [m - 0.6 + 0.8 * zoom, lerp(2.0, 1.9, zoom), lerp(10.5, 7.2, zoom)], look: [m, lerp(1.25, 1.55, zoom), 0], fov: 46 };
  key.position.set(m + 10, 6, -12); key.target.position.set(m, 0, 0); rim.position.set(rx - 0.7, t > TL ? 2.6 : 1.3, 1.0);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.06 * pulse(t, D2, 0.4) + 0.03 * pulse(t, TL, 0.3) + 0.025; const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.65; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0; T_ = t;
  rays(0, H, 'rgba(255,220,170,1)', 0.78, 0.2);
  const bulls = finalBulls(t); const hz = P.haze;
  const back = bulls.filter(b => b.z < -0.05).sort((a, b) => a.z - b.z), front = bulls.filter(b => b.z >= -0.05 && !b.lead).sort((a, b) => a.z - b.z);
  back.filter(b => !b.lead).forEach(b => drawBull(b, t, b.haze || 0, hz)); dustWall(bulls[0].x, t, hz, 1.3);
  if (t < TJ) dustKick(rx, 0, t, 1, 7, hz);
  P.ch.root.updateMatrixWorld(true); const sd = saddleState(t);
  if (sd.p[2] < -0.1) drawSaddle(...sd.p, sd.a);
  const riding = t > TJ + 0.35; if (!riding) drawSticks([P.ch], null, t);
  drawBull(bulls[0], t, 0, hz); if (sd.p[2] >= -0.1) drawSaddle(...sd.p, sd.a);
  if (riding) drawSticks([P.ch], null, t);
  front.forEach(b => drawBull(b, t, b.haze || 0, hz));
  fgGrass(P, t, m, 0, H); motes(t, 0, H, '#ffd8a0', 60);
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.85 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.5; octx.fillStyle = '#ffa030'; octx.shadowColor = '#ff8a10'; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  PANELS.forEach(P => placeRunner(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.outT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    const bu = prog(t, 30.8, 32.78) * (t < 32.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 4.75, 'RUN. THE STAMPEDE IS COMING.', '#fff'], [5.1, 9.9, 'MOTIVATION STARTS FAST...', '#8fcaff'], [10.0, 12.3, '...AND BURNS OUT FAST.', '#8fcaff'], [12.6, 15.0, 'MOTIVATION IS GONE.', '#8fcaff'],
        [15.2, 19.9, 'EGO WANTS TO LOOK TOUGH.', '#d3a6ff'], [20.3, 23.6, 'EGO GOT TOSSED.', '#d3a6ff'], [23.8, 27.6, 'DISCIPLINE KEEPS THE SAME PACE.', '#ffb0b8'], [27.8, 32.75, "HE'S RUNNING ON EMPTY...", '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.9)'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  } else {
    renderFinal(t);
    if (!CLEAN) { const hy = TT ? 230 : 190; pill('DISCIPLINE', hy, RED, prog(t, D2 + 0.1, D2 + 0.3) * (1 - prog(t, 38.6, 39.2)), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 460);
      text('SAME PACE. EVERY DAY.', W / 2, hy + 95, 32, 800, 'rgba(255,255,255,.9)', 5, prog(t, D2 + 0.4, D2 + 0.7) * (1 - prog(t, 38.6, 39.2)), 'center', 'rgba(0,0,0,.9)');
      text("HE DIDN'T RUN FROM IT. HE RODE IT.", W / 2, hy + 160, 40, 900, RED, 4, prog(t, 36.5, 36.8) * (1 - prog(t, 38.8, 39.2)), 'center', REDA(.85)); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3) + 0.25 * pulse(t, TL, 0.15));
  }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, prog(t, 39.2, 40)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
