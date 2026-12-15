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
// ================= GLOW UP — bullied fat kid, one year, comes back. 90 s =================
const D1 = 34, D2 = 74, END = 90, SEG = 2;
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
const emis = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });
const V3 = new THREE.Vector3(), V4 = new THREE.Vector3();

// ---------- poses ----------
const POINT = { lean: -0.1, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.45, 0.3, 1.55, 0], aR: [1.45, 0.12, 0.05, 0] };
const LAUGHB = t => ({ lean: -0.2 + 0.06 * Math.sin(t * 17), head: -0.35, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.5, 1.4, 0], aR: [0.3, 0.5, 1.4, 0] });
const BELLYL = t => ({ lean: 0.25 + 0.06 * Math.sin(t * 16), head: 0.2, L: [0.1, -0.2, 0.08], R: [0.1, -0.2, 0.08], aL: [0.5, 0.3, 1.55, 0], aR: [0.5, 0.3, 1.55, 0] });
const SIT_POINT = t => ({ ...SIT, lean: -0.15 + 0.05 * Math.sin(t * 16), head: -0.3, aR: [1.4, 0.15, 0.05, 0], aL: [0.4, 0.3, 1.4, 0] });
const SIT_LAUGH = t => ({ ...SIT, lean: -0.25 + 0.07 * Math.sin(t * 17), head: -0.4, aL: [0.3, 0.5, 1.5, 0], aR: [0.3, 0.5, 1.5, 0] });
const SIT_SHAME = { ...SIT, lean: 0.25, head: 0.55, aL: [0.5, 0.1, 1.0, 0], aR: [0.5, 0.1, 1.0, 0] };
const SHAME = { lean: 0.12, head: 0.5, L: [0, 0, 0.07], R: [0, 0, 0.07], aL: [0.05, 0.05, 0.1, 0], aR: [0.05, 0.05, 0.1, 0] };
const CROSS = { lean: -0.03, head: 0, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.95, 0.42, 1.95, 0], aR: [0.95, 0.42, 1.95, 0] };
const CLIP = { ...STAND, head: 0.05, aL: [0.7, 0.1, 1.5, 0], aR: [0.3, 0.2, 0.6, 0] };
const PUNCH = u => ({ lean: 0.18, head: -0.05, L: [0.3, -0.2, 0.15], R: [-0.3, 0, 0.12], aL: [0.6, 0.1, 1.8, 0], aR: [lerp(0.6, 1.55, u), 0.05, lerp(1.9, 0.05, u), 0] });
const SHOVE = u => ({ lean: lerp(0, 0.25, u), head: 0, L: [0.25, -0.1, 0.1], R: [-0.2, 0, 0.1], aL: [lerp(0.8, 1.45, u), 0.15, lerp(1.6, 0.1, u), 0], aR: [lerp(0.8, 1.45, u), 0.15, lerp(1.6, 0.1, u), 0] });
const KICK = u => ({ lean: lerp(0, -0.25, u), head: 0, L: [0, 0, 0.08], R: [lerp(0.2, 1.35, u), lerp(-1.2, -0.05, u), 0.08], aL: [0.3, 0.6, 0.6, 0], aR: [0.3, 0.6, 0.6, 0] });
const STUMBLE = { lean: -0.35, head: -0.2, L: [0.3, -0.3, 0.15], R: [-0.2, -0.1, 0.15], aL: [0.6, 0.9, 0.4, 0], aR: [0.6, 0.9, 0.4, 0] };
const DOWN = { lean: 0.35, head: 0.55, py: -0.42, L: [1.45, -0.7, 0.22], R: [1.3, -0.4, 0.22], aL: [0.4, 0.3, 1.9, 0], aR: [0.25, 0.3, 0.4, 0] };
const PHONE_SIT = { ...SIT, lean: 0.15, head: 0.45, aL: [0.7, 0.05, 1.7, 0], aR: [0.7, 0.05, 1.7, 0] };
const MEW = { ...STAND, lean: -0.02, head: -0.18, aL: [0.05, 0.12, 0.15, 0], aR: [0.05, 0.12, 0.15, 0] };
const TOUCHF = { ...STAND, head: -0.05, aL: [0.3, 0.1, 2.5, 0], aR: [0.3, 0.1, 2.5, 0] };
const DRINK = { ...STAND, head: -0.4, aR: [1.2, 0.1, 2.4, 0], aL: [0.05, 0.15, 0.2, 0] };
const HOLDF = { ...STAND, head: 0.25, aL: [0.75, 0.1, 1.2, 0], aR: [0.75, 0.1, 1.2, 0] };
const CARD = { ...STAND, head: -0.05, aR: [1.3, 0.2, 0.7, 0], aL: [0.05, 0.12, 0.2, 0] };
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
const TOPP = { lean: 0, head: 0.05, L: [0.5, -1.0, 0.06], R: [0.38, -1.15, 0.06], aL: [0, 1.15, 0, 2.05], aR: [0, 1.15, 0, 2.05] };
const BENCH_D = { lean: 0, head: 0.05, L: [1.4, -1.5, 0.2], R: [1.4, -1.5, 0.2], aL: [0.55, 0.9, 1.4, 0], aR: [0.55, 0.9, 1.4, 0] };
const BENCH_U = { ...BENCH_D, aL: [1.5, 0.25, 0, 0], aR: [1.5, 0.25, 0, 0] };
const SLEEP = { ...LIE, head: 0.05, aL: [0.1, 0.25, 0.3, 0], aR: [0.1, 0.25, 0.3, 0] };
const STOP = { ...STAND, lean: -0.03, head: -0.05, aR: [1.4, 0.25, 0.25, 0], aL: [0.05, 0.12, 0.15, 0] };
const SHOCK = t => ({ lean: -0.12, head: -0.1, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.4, 0.3, 2.3, 0], aR: [0.4, 0.3, 2.3, 0] });
const SIT_SHOCK = { ...SIT, lean: -0.2, head: -0.1, aL: [0.4, 0.3, 2.3, 0], aR: [0.4, 0.3, 2.3, 0] };
const FLIRT = t => ({ ...STAND, lean: 0.05, head: 0.12 + 0.05 * Math.sin(t * 4), aL: [0.25, 0.1, 2.2, 0], aR: [0.9 + 0.2 * Math.sin(t * 5), 0.4, 1.4, 0] });
const SIT_REST = { ...SIT, lean: 0.45, head: 0.6, aL: [0.4, 0.15, 1.4, 0], aR: [0.4, 0.15, 1.4, 0] };
const SIT_GRASS = SIT;

// ---------- materials / textures ----------
const tileTex = (a, b, n = 8) => { const t = canvasTex(512, 512, (g, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const plankTex = (c1, c2) => { const t = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(((i * 197) % 512), i * 32, 3, 32); g.fillRect(0, i * 32, w, 1.5); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const brickTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4d2a24'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) { const x = c * 64 - (r % 2) * 32, y = r * 32; g.fillStyle = `hsl(${8 + Math.random() * 10},${35 + Math.random() * 15}%,${26 + Math.random() * 10}%)`; g.fillRect(x + 2, y + 2, 60, 28); } });
brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;
const graffTex = canvasTex(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 150px Inter'; g.lineWidth = 14; g.strokeStyle = '#111'; g.textAlign = 'center'; for (const [s, x, y, c, r] of [['LOSER', 330, 220, '#3ddcff', -0.12], ['FAT', 760, 330, '#c6ff3d', 0.1]]) { g.save(); g.translate(x, y); g.rotate(r); g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); } g.fillStyle = '#ff66cc'; g.beginPath(); g.arc(560, 420, 40, 0, 7); g.fill(); });
const boardTex = canvasTex(1024, 384, (g, w, h) => { g.fillStyle = '#1f3a2e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 400; i++) g.fillRect(Math.random() * w, Math.random() * h, 6, 2); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 54px Inter'; g.fillText('y = 2x + 7', 60, 110); g.fillText('E = mc²', 620, 120); g.font = '600 40px Inter'; g.fillText('HOMEWORK: p. 118', 60, 230); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(620, 300); g.lineTo(760, 200); g.lineTo(900, 300); g.closePath(); g.stroke(); });
const posterTex = (bg, fg, s1, s2) => canvasTex(256, 360, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '900 52px Inter'; g.textAlign = 'center'; g.fillText(s1, w / 2, 150); g.font = '800 30px Inter'; g.fillText(s2, w / 2, 210); g.fillRect(40, 250, w - 80, 10); });

const SETS = {}; let CUR = null;
function mkSet(name, x0) { const g = new THREE.Group(); g.position.x = x0; g.visible = false; scene.add(g); SETS[name] = { g, x0 }; return g; }
const at = (g, mesh, x, y, z) => { mesh.position.set(x, y, z); g.add(mesh); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
const plane = (g, w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; };
const metal = std(0x22252b, 0.45, 0.7), chrome = std(0xc8ccd4, 0.25, 0.9);

// ===== CLASSROOM =====
const CLS = mkSet('class', 0);
{ const g = CLS; const ft = tileTex('#cfc6b4', '#bdb3a0', 10); ft.repeat.set(3, 3); plane(g, 12, 10, std(0xffffff, 0.7, 0, { map: ft }), 0, 0, 0, -Math.PI / 2);
  const wallM = std(0xe8dcc0, 0.95); plane(g, 12, 4, wallM, 0, 2, -3.3); plane(g, 12, 4, std(0xd9cdb0, 0.95), 0, 2, 3.4, 0, Math.PI); plane(g, 8, 4, std(0xe0d4b8, 0.95), -4.2, 2, 0, 0, Math.PI / 2); plane(g, 8, 4, std(0xe0d4b8, 0.95), 4.2, 2, 0, 0, -Math.PI / 2);
  plane(g, 12, 0.9, std(0x8a6a4a, 0.8), 0, 0.45, -3.28); plane(g, 12, 0.9, std(0x8a6a4a, 0.8), 0, 0.45, 3.38, 0, Math.PI);
  const bd = plane(g, 3.6, 1.35, new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.9 }), 0, 1.75, -3.27); box(3.75, 0.07, 0.1, std(0x8a6a4a, 0.7), 0, 1.04, -3.24, g);
  box(1.2, 0.75, 0.6, std(0x7a5236, 0.7), -2.2, 0.375, -2.4, g); // teacher desk
  // windows on the back wall (bright daylight)
  for (const x of [-2.6, 0, 2.6]) { plane(g, 1.6, 1.6, new THREE.MeshBasicMaterial({ color: 0xcfe8ff }), x, 2.0, 3.37, 0, Math.PI); box(1.7, 0.06, 0.06, std(0xffffff, 0.6), x, 2.0, 3.33, g); box(0.06, 1.7, 0.06, std(0xffffff, 0.6), x, 2.0, 3.33, g); }
  // lockers on left wall
  const lk = [0x2e6fb0, 0x2f8f5a, 0xb0472e]; for (let i = 0; i < 6; i++) { const b = box(0.08, 1.8, 0.55, std(lk[i % 3], 0.5, 0.3), -4.15, 0.9, -1.8 + i * 0.58, g); }
  // posters + clock
  for (const [x, a] of [[2.6, ['#ff2a3d', '#fff', 'READ', 'every day']], [-3.2, ['#ffd24a', '#111', 'MATH', 'is fun']]]) plane(g, 0.7, 0.98, new THREE.MeshStandardMaterial({ map: posterTex(...a), roughness: 0.9 }), x, 1.9, -3.27);
  // door on right wall
  CLS.door = plane(g, 1.0, 2.1, std(0x6b4a30, 0.7), 4.17, 1.05, -2.2, 0, -Math.PI / 2);
  // desks: two rows facing the board (-z)
  CLS.desks = []; for (const z of [-1.2, 0.6]) for (const x of [-2.2, -0.75, 0.75, 2.2]) { box(0.8, 0.05, 0.5, std(0xc49a6c, 0.6), x, 0.74, z - 0.55, g); for (const dx of [-0.36, 0.36]) box(0.04, 0.72, 0.45, metal, x + dx, 0.36, z - 0.55, g);
    box(0.42, 0.04, 0.4, std(0x2e5f9a, 0.6), x, 0.45, z, g); box(0.42, 0.42, 0.04, std(0x2e5f9a, 0.6), x, 0.7, z + 0.2, g); box(0.03, 0.44, 0.03, metal, x - 0.18, 0.22, z - 0.17, g); box(0.03, 0.44, 0.03, metal, x + 0.18, 0.22, z + 0.17, g); CLS.desks.push([x, z]); }
  const l = new THREE.PointLight(0xfff2dc, 10, 14, 1.2); l.position.set(0, 3.6, 0); g.add(l);
}
// ===== SCHOOL GYM HALL (PE) =====
const HALL = mkSet('hall', 40);
{ const g = HALL; const pt = plankTex('#c99558', '#bf8a4d'); pt.repeat.set(4, 4); plane(g, 16, 12, std(0xffffff, 0.45, 0, { map: pt }), 0, 0, 0, -Math.PI / 2);
  const lm = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (const z of [-1, 1.5]) plane(g, 14, 0.05, lm, 0, 0.003, z, -Math.PI / 2); const cc = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.06, 48), lm); cc.rotation.x = -Math.PI / 2; cc.position.set(3.2, 0.004, 0.3); g.add(cc);
  plane(g, 16, 6, std(0x9fb2c8, 0.95), 0, 3, -3.4); plane(g, 16, 1.2, std(0x2c4a7a, 0.8), 0, 0.6, -3.38);
  for (let i = 0; i < 8; i++) box(0.05, 2.6, 0.05, std(0xc49a6c, 0.6), -5 + i * 0.22, 1.3, -3.3, g); for (let j = 0; j < 12; j++) box(1.6, 0.035, 0.035, std(0xc49a6c, 0.6), -4.23, 0.2 + j * 0.21, -3.25, g); // wall bars
  box(1.2, 0.8, 0.05, std(0xffffff, 0.5), 3.2, 3.0, -3.3, g); box(0.45, 0.02, 0.45, std(0xff5a1f, 0.5), 3.2, 2.7, -3.0, g); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), std(0xff5a1f, 0.5)); rim.rotation.x = Math.PI / 2; rim.position.set(3.2, 2.68, -2.95); g.add(rim);
  plane(g, 3.2, 0.7, new THREE.MeshStandardMaterial({ map: canvasTex(640, 140, (c, w, h) => { c.fillStyle = '#ff2a3d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 80px Inter'; c.textAlign = 'center'; c.fillText('PE  CLASS', w / 2, 100); }) }), -0.6, 3.4, -3.38);
  // scale
  box(0.7, 0.08, 0.55, std(0xdde2e8, 0.4, 0.3), 0, 0.04, -0.4, g); box(0.06, 1.05, 0.06, chrome, 0, 0.6, -0.68, g); HALL.dispM = new THREE.MeshBasicMaterial({ color: 0xffffff }); HALL.dispCv = document.createElement('canvas'); HALL.dispCv.width = 256; HALL.dispCv.height = 128; HALL.dispTex = new THREE.CanvasTexture(HALL.dispCv); HALL.dispTex.colorSpace = THREE.SRGBColorSpace; HALL.dispM.map = HALL.dispTex;
  box(0.4, 0.22, 0.08, std(0x22252b, 0.5), 0, 1.2, -0.68, g); plane(g, 0.34, 0.16, HALL.dispM, 0, 1.2, -0.635);
  for (const x of [-4, 0, 4]) { const l = new THREE.PointLight(0xfff6e8, 7, 12, 1.2); l.position.set(x, 4.5, 0); g.add(l); }
  for (let i = 0; i < 4; i++) box(0.6, 0.6, 0.6, std([0x2e6fb0, 0xd04a2e, 0x2f8f5a, 0xe0a030][i], 0.7), 5.2 + (i % 2) * 0.1, 0.3, -2.6 + i * 0.7, g); // mats/boxes
}
function drawScale(kg) { const c = HALL.dispCv.getContext('2d'); c.fillStyle = '#081008'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#ff3a46'; c.font = '900 72px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kg, 128, 66); HALL.dispTex.needsUpdate = true; }
drawScale('118');
// ===== STREET / ALLEY =====
const ALY = mkSet('alley', 80);
{ const g = ALY; const ax = noiseTex('#3a3b40', 16000, 0.12); ax.repeat.set(6, 6); plane(g, 30, 14, std(0xffffff, 0.85, 0, { map: ax }), 0, 0, 0, -Math.PI / 2);
  plane(g, 30, 1.5, std(0x5a5c62, 0.9), 0, 0.01, 2.4, -Math.PI / 2);
  const bm = std(0xffffff, 0.9, 0, { map: brickTex }); brickTex.repeat.set(5, 2); plane(g, 24, 6, bm, 0, 3, -2.5); plane(g, 8, 6, bm, -6, 3, 1.5, 0, Math.PI / 2);
  plane(g, 5, 2.5, new THREE.MeshStandardMaterial({ map: graffTex, transparent: true, roughness: 0.9 }), 1.0, 1.6, -2.48);
  // dumpster, trash bags, pipes, fire escape window
  box(1.6, 1.1, 0.9, std(0x2f6b3a, 0.6, 0.3), -3.2, 0.55, -1.8, g); box(1.7, 0.08, 1.0, std(0x255a30, 0.6, 0.3), -3.2, 1.14, -1.8, g);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), std(0x15161a, 0.3)); b.scale.y = 0.75; at(g, b, -2.1 + i * 0.45, 0.24, -1.9 + (i % 2) * 0.2); }
  box(0.12, 6, 0.12, metal, 3.4, 3, -2.4, g); box(0.12, 6, 0.12, metal, -5.4, 3, -2.4, g);
  for (const x of [-1.5, 3.5, 6]) { const w = plane(g, 1.0, 1.2, std(0x223040, 0.3, 0, { emissive: 0xffb860, emissiveIntensity: 0.5 }), x, 4.2, -2.47); }
  // street lamp
  box(0.1, 4, 0.1, metal, 4.6, 2, -1.2, g); ALY.bulb = at(g, new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), emis(0xffd9a0, 3)), 4.6, 4.0, -1.0);
  ALY.lamp = new THREE.PointLight(0xffc27a, 14, 10, 1.3); ALY.lamp.position.set(4.6, 3.8, -0.6); g.add(ALY.lamp);
  // far buildings for runs
  for (let i = 0; i < 12; i++) box(2.6, 6 + (i * 37 % 5), 2, std(0x2a2d3a, 0.9), -14 + i * 2.8, 3 + (i * 37 % 5) / 2, -6, g);
  ALY.sky = plane(g, 60, 20, new THREE.MeshBasicMaterial({ color: 0xff8a5a }), 0, 8, -9);
}
// ===== HOME (bedroom + mirror + kitchen corner) =====
const HOME = mkSet('home', 120);
{ const g = HOME; const pt = plankTex('#6e4b33', '#634330'); pt.repeat.set(3, 3); plane(g, 12, 10, std(0xffffff, 0.7, 0, { map: pt }), 0, 0, 0, -Math.PI / 2);
  plane(g, 12, 4, std(0x34405e, 0.95), 0, 2, -2.6); plane(g, 8, 4, std(0x2e3954, 0.95), -3.6, 2, 0, 0, Math.PI / 2); plane(g, 8, 4, std(0x2e3954, 0.95), 4.0, 2, 0, 0, -Math.PI / 2);
  // bed (right)
  box(1.3, 0.42, 2.1, std(0x5a3e2c, 0.7), 2.9, 0.21, -1.4, g); box(1.24, 0.16, 2.0, std(0xe9e9ef, 0.9), 2.9, 0.5, -1.4, g); box(1.26, 0.12, 1.3, std(0x8b2a35, 0.9), 2.9, 0.6, -1.0, g); box(0.8, 0.14, 0.4, std(0xffffff, 0.9), 2.9, 0.62, -2.15, g); box(1.3, 0.9, 0.1, std(0x5a3e2c, 0.7), 2.9, 0.65, -2.5, g);
  HOME.BED = [2.9, 0.68, -1.35];
  // mirror + sink (center-left) on the back wall
  HOME.mir = { x: -0.4, y: 1.55, z: -2.56, w: 1.1, h: 1.5 };
  box(1.24, 1.64, 0.05, std(0x1a1a1f, 0.4, 0.5), -0.4, 1.55, -2.58, g); plane(g, 1.1, 1.5, std(0x9fb0c8, 0.08, 0.9), -0.4, 1.55, -2.55);
  box(0.9, 0.12, 0.5, std(0xf0f0f4, 0.3), -0.4, 0.86, -2.3, g); box(0.5, 0.8, 0.4, std(0x2a2d36, 0.6), -0.4, 0.4, -2.35, g); box(0.04, 0.2, 0.04, chrome, -0.4, 1.0, -2.48, g);
  const ml = new THREE.PointLight(0xfff0d8, 5, 4, 1.3); ml.position.set(-0.4, 2.5, -2.2); g.add(ml); at(g, new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.08), emis(0xfff0d8, 2.5)), -0.4, 2.42, -2.5);
  // kitchen corner (left)
  box(1.6, 0.9, 0.62, std(0xe8e8ec, 0.5), -2.7, 0.45, -2.25, g); box(1.7, 0.05, 0.68, std(0x2a2a30, 0.3), -2.7, 0.92, -2.25, g); box(0.75, 2.0, 0.7, std(0xdfe3ea, 0.35, 0.3), -3.2, 1.0, -0.9, g);
  box(1.6, 0.6, 0.35, std(0xe8e8ec, 0.5), -2.7, 2.1, -2.4, g);
  // desk + poster + window
  plane(g, 1.2, 1.3, new THREE.MeshBasicMaterial({ color: 0x0c1430 }), 1.4, 1.9, -2.58); box(1.3, 0.05, 0.05, std(0xdddddd, 0.6), 1.4, 1.9, -2.56, g); box(0.05, 1.35, 0.05, std(0xdddddd, 0.6), 1.4, 1.9, -2.56, g);
  HOME.win = plane(g, 1.2, 1.3, new THREE.MeshBasicMaterial({ color: 0x0c1430 }), 1.4, 1.9, -2.585);
  plane(g, 0.6, 0.85, new THREE.MeshStandardMaterial({ map: posterTex('#111', '#ff2a3d', 'NO', 'DAYS OFF'), roughness: 0.9 }), 3.97, 1.8, -0.5, 0, -Math.PI / 2);
  const rug = plane(g, 2.2, 1.5, std(0x6b2a35, 0.95), 0.6, 0.004, 0.1, -Math.PI / 2);
  HOME.lamp = new THREE.PointLight(0xffc98a, 8, 9, 1.3); HOME.lamp.position.set(1.0, 3.2, 0.5); g.add(HOME.lamp);
}
// ===== GYM =====
const GYM = mkSet('gym', 160);
{ const g = GYM; const rt = noiseTex('#202226', 20000, 0.1); rt.repeat.set(5, 5); plane(g, 16, 12, std(0xffffff, 0.8, 0, { map: rt }), 0, 0, 0, -Math.PI / 2);
  plane(g, 16, 5, std(0x1c1e24, 0.9), 0, 2.5, -3.2); plane(g, 9, 2.2, std(0x8da0b8, 0.05, 0.95), 0, 1.4, -3.18);
  plane(g, 8, 5, std(0x22242a, 0.9), -5, 2.5, 0, 0, Math.PI / 2);
  at(g, new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2a3d })), 0, 2.85, -3.15); at(g, new THREE.Mesh(new THREE.BoxGeometry(14, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xff2a3d })), 0, 0.15, -3.15);
  plane(g, 2.6, 0.55, new THREE.MeshBasicMaterial({ map: canvasTex(640, 136, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff2a3d'; c.shadowColor = '#ff2a3d'; c.shadowBlur = 20; c.font = '900 84px Inter'; c.textAlign = 'center'; c.fillText('IRON HOUSE', w / 2, 98); }), toneMapped: false }), 0, 3.3, -3.17);
  // power rack (x -2.6)
  for (const [x, z] of [[-3.1, -1.6], [-2.1, -1.6], [-3.1, -0.6], [-2.1, -0.6]]) box(0.08, 2.4, 0.08, std(0x111114, 0.5, 0.6), x, 1.2, z, g); box(1.1, 0.08, 0.08, std(0x111114, 0.5, 0.6), -2.6, 2.4, -1.6, g); box(1.1, 0.08, 0.08, std(0x111114, 0.5, 0.6), -2.6, 2.4, -0.6, g);
  GYM.PULL = { x: -2.6, y: 2.36, z: -1.1 }; box(0.05, 0.05, 1.1, chrome, -2.6, 2.36, -1.1, g);
  // flat bench (center) along z
  box(0.32, 0.1, 1.2, std(0x1a1a1e, 0.6), 0.2, 0.45, -0.4, g); box(0.08, 0.4, 0.08, metal, 0.2, 0.2, -0.9, g); box(0.08, 0.4, 0.08, metal, 0.2, 0.2, 0.1, g); for (const x of [-0.25, 0.65]) box(0.06, 1.1, 0.06, metal, x, 0.55, -0.95, g);
  GYM.BENCH = [0.2, 0.58, -0.35];
  // dumbbell rack (right)
  box(2.2, 0.08, 0.5, metal, 2.9, 0.7, -2.3, g); for (let i = 0; i < 8; i++) { const r = 0.07 + 0.01 * (i % 4); for (const dx of [-0.08, 0.08]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 12), std(0x111114, 0.5, 0.4)); p.rotation.z = Math.PI / 2; at(g, p, 2.0 + i * 0.26 + dx, 0.82, -2.3); } }
  // treadmill (left front)
  box(0.7, 0.18, 1.6, std(0x18181c, 0.6), -2.6, 0.09, 1.2, g); box(0.6, 0.02, 1.4, std(0x050505, 0.9), -2.6, 0.19, 1.2, g); box(0.06, 1.2, 0.06, metal, -2.9, 0.7, 0.5, g); box(0.06, 1.2, 0.06, metal, -2.3, 0.7, 0.5, g); box(0.7, 0.3, 0.12, std(0x111114, 0.4), -2.6, 1.3, 0.5, g); at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ color: 0xff2a3d })), -2.6, 1.32, 0.565);
  GYM.TREAD = [-2.6, 0.2, 1.3];
  // squat spot plates
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20), std(0x111114, 0.5, 0.4)); at(g, p, 3.8, 0.03 + i * 0.05, 0.6); }
  GYM.lights = []; for (const [x, c] of [[-3, 0xff4050], [0, 0xffffff], [3, 0xff4050]]) { const l = new THREE.PointLight(c, 9, 9, 1.2); l.position.set(x, 3.4, -0.5); g.add(l); GYM.lights.push(l); }
}

// ---------- small details everywhere ----------
const cyl = (g, r, h, mat, x, y, z, seg = 16) => at(g, new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat), x, y, z);
const sph = (g, r, mat, x, y, z) => at(g, new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat), x, y, z);
const PAL = [0xc0392b, 0x2e6fb0, 0xe0a030, 0x2f8f5a, 0x7d4bb0, 0xd0d0d0, 0xb04a2e, 0x355070, 0xff7eb6, 0x16a085];
function plant(g, x, z, s = 1) { cyl(g, 0.16 * s, 0.32 * s, std(0xb5652e, 0.8), x, 0.16 * s, z); for (let i = 0; i < 7; i++) sph(g, (0.13 + 0.04 * (i % 3)) * s, std(i % 2 ? 0x2f8f4a : 0x3fa35a, 0.8), x + Math.sin(i * 2.4) * 0.14 * s, (0.45 + 0.12 * (i % 3)) * s, z + Math.cos(i * 2.4) * 0.14 * s); }
function books(g, x, y, z, n, dir = 'x', depth = 0.18) { let o = 0; for (let i = 0; i < n; i++) { const w = 0.035 + 0.02 * ((i * 7) % 3), h = 0.2 + 0.05 * ((i * 5) % 3); const b = dir === 'x' ? box(w, h, depth, std(PAL[(i * 3) % PAL.length], 0.7), x + o, y + h / 2, z, g) : box(depth, h, w, std(PAL[(i * 3) % PAL.length], 0.7), x, y + h / 2, z + o, g); if (i % 7 === 5) b.rotation[dir === 'x' ? 'z' : 'x'] = 0.25; o += w + 0.004; } }
function texPlane(g, w, h, draw, x, y, z, ry = 0, basic = false) { const t = canvasTex(Math.round(256 * w / h) || 256, 256, draw); return plane(g, w, h, basic ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), x, y, z, 0, ry); }
const clockFace = (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 10; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = '#111'; c.fillRect(w / 2 + Math.cos(a) * 100 - 4, h / 2 + Math.sin(a) * 100 - 4, 8, 8); } c.lineWidth = 8; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + 50, h / 2 - 40); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 - 20, h / 2 - 90); c.stroke(); };
const outside = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fc6ff'); g.addColorStop(1, '#dff0ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#9fb4c8'; c.fillRect(0, h * 0.62, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#3e8f4e' : '#2f7a40'; c.beginPath(); c.arc(i * w / 5, h * 0.66, 40 + (i * 13) % 25, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(w * 0.3, h * 0.2, 60, 18, 0, 0, 7); c.fill(); };
{ // CLASSROOM
  const g = CLS;
  for (const x of [-2.6, 0, 2.6]) texPlane(g, 1.58, 1.58, outside, x, 2.0, 3.365, Math.PI, true);
  texPlane(g, 0.5, 0.5, clockFace, 1.6, 3.0, -3.26);
  for (const x of [-2.4, 0, 2.4]) for (const z of [-1.5, 1.2]) { at(g, new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.3), emis(0xfff6e6, 1.6)), x, 3.95, z); }
  plane(g, 12, 10, std(0xf2efe8, 0.95), 0, 4.0, 0, Math.PI / 2);
  CLS.desks.forEach(([x, z], i) => { box(0.22, 0.015, 0.3, std(PAL[i % PAL.length], 0.7), x - 0.15, 0.775, z - 0.55, g); box(0.2, 0.012, 0.28, std(0xf8f8f2, 0.9), x + 0.15, 0.772, z - 0.5, g); const pc = cyl(g, 0.006, 0.16, std(0xffcc33, 0.6), x + 0.2, 0.785, z - 0.62, 6); pc.rotation.z = Math.PI / 2;
    const bp = box(0.3, 0.36, 0.16, std([0x2e6fb0, 0xd04a2e, 0x2f8f5a, 0x7d4bb0, 0xe0a030][i % 5], 0.8), x + 0.32, 0.18, z + 0.05, g); bp.rotation.y = 0.3; });
  // teacher desk items
  sph(g, 0.15, std(0x3a7bd5, 0.6), -2.5, 0.95, -2.4); cyl(g, 0.02, 0.1, std(0x8a6a4a, 0.6), -2.5, 0.8, -2.4); books(g, -2.1, 0.75, -2.45, 6); box(0.2, 0.12, 0.2, std(0xff5a1f, 0.5), -1.8, 0.81, -2.3, g);
  // bookshelf + plant + trash bin + flag bunting
  box(0.35, 1.4, 1.2, std(0x7a5236, 0.7), 3.95, 0.7, 1.6, g); for (const y of [0.25, 0.7, 1.15]) books(g, 3.95, y, 1.1, 14, 'z', 0.25);
  plant(g, 3.6, -2.8, 1.2); plant(g, -3.7, 2.8, 1.0); cyl(g, 0.17, 0.4, std(0x444a55, 0.6), -3.0, 0.2, -2.9);
  for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 3), std(PAL[i % PAL.length], 0.7)); f.rotation.x = Math.PI; at(g, f, -3.9 + i * 0.6, 3.35 - 0.12 * Math.sin(i / 13 * Math.PI * 3), -3.2); }
  texPlane(g, 1.2, 0.8, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2e6fb0'; c.fillRect(0, 0, w, 60); c.fillStyle = '#fff'; c.font = '900 40px Inter'; c.fillText('CLASS 9B', 20, 44); c.fillStyle = '#333'; c.font = '600 26px Inter'; ['MON  MATH', 'TUE  BIO', 'WED  PE', 'THU  ENG', 'FRI  HIST'].forEach((s, i) => c.fillText(s, 24, 100 + i * 30)); }, 4.15, 1.7, 1.2, -Math.PI / 2);
}
{ // PE HALL
  const g = HALL;
  for (const x of [-4, -1.3, 1.3, 4]) for (const z of [-1.5, 1.5]) at(g, new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), emis(0xffffff, 1.4)), x, 5.4, z);
  plane(g, 16, 12, std(0x5a6472, 0.95), 0, 5.5, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) box(6, 0.3, 0.6, std(0x2c4a7a, 0.6), -1.0, 0.15 + i * 0.3, 3.2 + i * 0.6, g); // bleachers behind camera side
  for (let i = 0; i < 4; i++) box(0.5, 0.3 * (i + 1), 2.5, std(0x2c4a7a, 0.6), -6.5 - i * 0.5, 0.15 * (i + 1), 0.0, g);
  cyl(g, 0.035, 4.2, std(0xc8a66a, 0.9), -3.0, 3.3, -2.6, 8); // climbing rope
  box(0.9, 0.06, 0.35, metal, 4.6, 0.55, -3.0, g); for (let i = 0; i < 4; i++) sph(g, 0.12, std(0xff6a1f, 0.6), 4.25 + i * 0.24, 0.72, -3.0);
  for (const [x, z] of [[1.8, 1.8], [2.6, 1.8], [3.4, 1.8], [-1.6, 2.0]]) at(g, new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 12), std(0xff6a1f, 0.6)), x, 0.15, z);
  texPlane(g, 1.6, 0.6, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.font = '900 64px Inter'; c.fillStyle = '#ff3a46'; c.fillText('HOME 12', 30, 90); c.fillStyle = '#ffd24a'; c.fillText('GUEST 09', 30, 180); c.fillStyle = '#fff'; c.font = '800 40px Inter'; c.fillText('PERIOD 2', 420, 140); }, 1.5, 4.1, -3.37, 0, true);
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 3), std(i % 2 ? 0xff2a3d : 0xffffff, 0.7)); f.rotation.x = Math.PI; at(g, f, -4 + i * 1.0, 4.6, -3.3); }
  box(1.4, 1.8, 0.4, std(0x7d8a99, 0.5, 0.4), 6.2, 0.9, -2.2, g); // locker cabinet
}
{ // ALLEY / STREET
  const g = ALY;
  for (const [x, z, r] of [[-0.8, 1.6, 0.5], [2.2, 0.2, 0.35], [-4.2, 0.9, 0.4]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 24), std(0x101218, 0.05, 0.9)); p.rotation.x = -Math.PI / 2; p.scale.y = 0.6; at(g, p, x, 0.006, z); }
  for (const [x, z, s] of [[-4.6, -1.6, 0.5], [-4.6, -1.0, 0.4], [-4.1, -1.3, 0.35]]) box(s, s, s, std(0x8a6a4a, 0.85), x, s / 2, z, g);
  for (const x of [-2.6, 5.6]) { cyl(g, 0.22, 0.75, std(0x5a5f68, 0.5, 0.5), x, 0.375, -2.1); cyl(g, 0.24, 0.05, std(0x4a4f58, 0.5, 0.5), x, 0.77, -2.1); }
  for (const [x, y] of [[-1.0, 2.4], [5.0, 3.0]]) { box(0.7, 0.45, 0.4, std(0xb8bcc4, 0.5, 0.3), x, y, -2.3, g); }
  cyl(g, 0.05, 5, metal, -0.2, 2.5, -2.42, 8); // drain pipe
  for (let i = 0; i < 6; i++) texPlane(g, 0.32, 0.45, (c, w, h) => { c.fillStyle = ['#ffd24a', '#fff', '#ff7eb6', '#9fe3ff'][i % 4]; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 40px Inter'; c.fillText(['GIG', 'LOST', 'SALE', 'GYM'][i % 4], 14, 60); c.fillRect(14, 100, w - 28, 8); c.fillRect(14, 130, w - 60, 8); }, 2.6 + (i % 3) * 0.36, 1.3 + Math.floor(i / 3) * 0.5, -2.47);
  at(g, new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 14), std(0xff6a1f, 0.6)), 3.0, 0.25, 1.6);
  const mh = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), std(0x2a2b30, 0.5, 0.6)); mh.rotation.x = -Math.PI / 2; at(g, mh, 1.4, 0.007, 1.0);
  for (let i = 0; i < 3; i++) { const w = cyl(g, 0.01, 30, std(0x111111, 0.6), 0, 5.4 + i * 0.25, -1.5 + i * 0.3, 4); w.rotation.z = Math.PI / 2; }
  box(0.08, 2.6, 0.08, metal, 6.5, 1.3, 1.9, g); texPlane(g, 0.7, 0.35, (c, w, h) => { c.fillStyle = '#1f7a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Inter'; c.fillText('OAK ST', 40, 90); }, 6.5, 2.5, 1.96, 0);
  for (let i = 0; i < 10; i++) { const b = box(0.05, 0.05, 0.05, std(0xdddddd, 0.6), -3 + i * 0.9, 0.03, 0.3 + (i * 37 % 10) * 0.15, g); b.rotation.y = i; } // litter
}
{ // HOME
  const g = HOME;
  box(1.2, 0.05, 0.6, std(0x4a3528, 0.6), 1.4, 0.74, -2.25, g); for (const dx of [-0.55, 0.55]) box(0.05, 0.72, 0.55, std(0x3a2a20, 0.6), 1.4 + dx, 0.36, -2.25, g);
  box(0.55, 0.34, 0.03, std(0x111114, 0.3), 1.4, 1.05, -2.45, g); at(g, new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.29), emis(0x4a7fff, 0.8)), 1.4, 1.05, -2.43); box(0.4, 0.02, 0.14, std(0x222228, 0.4), 1.4, 0.775, -2.15, g);
  box(0.5, 0.06, 0.5, std(0x1a1a1e, 0.6), 1.4, 0.48, -1.6, g); box(0.5, 0.6, 0.06, std(0x1a1a1e, 0.6), 1.4, 0.8, -1.37, g);
  box(0.45, 0.5, 0.4, std(0x5a3e2c, 0.7), 2.0, 0.25, -2.35, g); cyl(g, 0.08, 0.3, std(0xf2e2c0, 0.6, 0, { emissive: 0xffc070, emissiveIntensity: 0.8 }), 2.0, 0.65, -2.35);
  texPlane(g, 0.25, 0.12, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a46'; c.font = '900 150px Inter'; c.fillText('6:00', 40, 200); }, 2.15, 0.56, -2.149, 0, true);
  box(1.0, 0.04, 0.25, std(0x7a5236, 0.7), 1.4, 1.75, -2.47, g); books(g, 1.0, 1.77, -2.47, 12);
  for (const [x, c] of [[-1.6, 0x3a7bd5], [-1.8, 0xff2a3d]]) { const cl = box(0.5, 0.08, 0.4, std(c, 0.9), x, 0.04, 0.8, g); cl.rotation.y = x; }
  for (const [x, z] of [[0.5, 1.2], [0.7, 1.25]]) box(0.12, 0.08, 0.28, std(0xf2f2f4, 0.6), x, 0.04, z, g);
  box(0.06, 0.6, 0.35, std(0xffffff, 0.9), 0.3, 1.2, -2.5, g); // towel
  cyl(g, 0.04, 0.1, std(0x9fe3ff, 0.4), -0.7, 0.97, -2.4); cyl(g, 0.008, 0.16, std(0xff2a3d, 0.5), -0.7, 1.08, -2.4, 6);
  for (let i = 0; i < 4; i++) box(0.08, 0.08, 0.01, std(PAL[i], 0.6), -3.1 + (i % 2) * 0.15, 1.2 + Math.floor(i / 2) * 0.15, -0.54, g);
  plant(g, 3.6, 0.6, 1.1);
  texPlane(g, 0.6, 0.85, (c, w, h) => { c.fillStyle = '#ffd24a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 64px Inter'; c.fillText('LEVEL', 22, 110); c.fillText('UP', 22, 180); }, 2.4, 1.9, -2.58);
  plane(g, 12, 10, std(0x262c40, 0.95), 0, 4.0, 0, Math.PI / 2);
}
{ // GYM
  const g = GYM;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), std(j % 2 === i % 2 ? 0x1a1b1f : 0x232428, 0.9)); tl.rotation.x = -Math.PI / 2; at(g, tl, -1 + i, 0.004, -1.5 + j); }
  cyl(g, 0.04, 1.2, metal, 4.3, 0.6, -1.0, 8); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - 0.02 * (i % 3), 0.2 - 0.02 * (i % 3), 0.05, 20), std(i < 2 ? 0xd81e30 : 0x16171b, 0.5, 0.3)); p.rotation.x = Math.PI / 2; at(g, p, 4.3, 0.3 + Math.floor(i / 2) * 0.3, -1.0 + (i % 2 ? 0.07 : -0.07)); }
  for (let i = 0; i < 6; i++) { sph(g, 0.1 + 0.015 * i, std(0x16171b, 0.4, 0.5), 1.0 + i * 0.32, 0.12 + 0.015 * i, -2.85); const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.06 + 0.01 * i, 0.015, 6, 12, Math.PI), std(0x16171b, 0.4, 0.5)); at(g, hnd, 1.0 + i * 0.32, 0.24 + 0.03 * i, -2.85); }
  box(0.1, 2.4, 0.1, metal, 5.5, 1.2, -2.6, g); box(0.1, 2.4, 0.1, metal, 6.5, 1.2, -2.6, g); box(1.1, 0.1, 0.1, metal, 6.0, 2.4, -2.6, g); box(0.3, 0.7, 0.2, std(0x111114, 0.5, 0.5), 6.0, 0.4, -2.6, g); // cable stack
  for (const x of [-4.2, 4.6]) { box(0.35, 0.5, 0.3, std(0x0a0a0c, 0.5), x, 3.0, -3.0, g); }
  texPlane(g, 0.8, 1.1, (c, w, h) => { c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff2a3d'; c.font = '900 56px Inter'; c.fillText('NO', 24, 90); c.fillText('EXCUSES', 24, 150); c.fillStyle = '#fff'; c.font = '700 26px Inter'; c.fillText('ONLY REPS.', 24, 200); }, -4.0, 1.9, -3.17);
  texPlane(g, 0.8, 1.1, (c, w, h) => { c.fillStyle = '#ff2a3d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 50px Inter'; c.fillText('DAY 1', 24, 90); c.fillText('OR', 24, 150); c.fillText('ONE DAY', 24, 210); }, 4.0, 1.9, -3.17);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 12), std([0x3a7bd5, 0xff2a3d, 0x2f8f5a][i], 0.8)); r.rotation.z = Math.PI / 2; at(g, r, -0.8, 0.07, 1.6 + i * 0.16); }
  cyl(g, 0.14, 0.25, std(0xeeeeee, 0.9), -1.9, 0.125, -0.4); cyl(g, 0.15, 0.03, std(0xffffff, 1), -1.9, 0.26, -0.4);
  box(0.4, 1.0, 0.35, std(0xb8bcc4, 0.4, 0.5), 6.8, 0.5, 0.5, g); cyl(g, 0.12, 0.35, std(0x9fe3ff, 0.2), 6.8, 1.2, 0.5);
  for (let i = 0; i < 3; i++) for (const z of [-1.8, 0.6]) at(g, new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.12), emis(0xffffff, 1.8)), -3 + i * 3, 3.9, z);
  for (let i = 0; i < 4; i++) { const b = box(0.08, 0.5 + 0.1 * (i % 2), 0.08, std(0x3a7bd5, 0.6), 2.0 + i * 0.12, 0.25, 1.9, g); } // water bottles
}

// lighting shared
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x302820, 0.8); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); scene.add(sun, sun.target);
const LOOK = { // per set: bg, fog, hemi, sun
  class: [0xcfe8ff, 0.012, 1.0, 1.3, 0xfff4e0], hall: [0x9fb2c8, 0.01, 1.0, 1.0, 0xffffff], alley: [0x241a30, 0.03, 0.35, 0.35, 0xff9a6a],
  home: [0x0c1020, 0.02, 0.45, 0.3, 0x9fb0ff], gym: [0x0a0a0c, 0.03, 0.35, 0.5, 0xffd0d0] };
function useSet(name, mood) { for (const k in SETS) SETS[k].g.visible = k === name; CUR = SETS[name]; const L = LOOK[name];
  scene.background.setHex(L[0]); scene.fog.color.setHex(L[0]); scene.fog.density = L[1]; hemi.intensity = L[2]; sun.intensity = L[3]; sun.color.setHex(L[4]);
  sun.position.set(CUR.x0 + 4, 9, 6); sun.target.position.set(CUR.x0, 0, 0);
  if (name === 'alley') { const m = mood || 'dusk'; const S = { dusk: [0xff8a5a, 0x241a30, 0.35, 14], dawn: [0xffc9a0, 0x6a7fa8, 0.9, 0], rain: [0x3a4458, 0x2a3040, 0.45, 8], night: [0x0b0f1e, 0x0b0f1e, 0.25, 14] }[m];
    ALY.sky.material.color.setHex(S[0]); scene.background.setHex(S[1]); scene.fog.color.setHex(S[1]); hemi.intensity = S[2]; sun.intensity = m === 'dawn' ? 1.6 : 0.35; sun.color.setHex(m === 'dawn' ? 0xffc59a : 0x9fb0ff); ALY.lamp.intensity = S[3]; ALY.bulb.material.emissiveIntensity = S[3] ? 3 : 0.3; }
  if (name === 'home') { const day = mood === 'day'; HOME.win.material.color.setHex(day ? 0xcfe8ff : 0x0c1430); hemi.intensity = day ? 0.9 : 0.45; }
}

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.6)'; hero.glowK = 0.35;
const old = makeChar(false); old.glowCol = 'rgba(255,255,255,0.2)';
const KIDS = [
  { hair: 'cap', col: '#3a7bd5', boy: 1 }, { hair: 'spike', col: '#2f8f5a', boy: 1 }, { hair: 'buzz', col: '#e0a030', boy: 1 },
  { hair: 'pony', col: '#7a4a2a' }, { hair: 'long', col: '#e8c46a' }, { hair: 'buns', col: '#1d1d22' }];
KIDS.forEach(K => { K.ch = makeChar(false); setBulk(K.ch, K.boy ? 0.15 : 0.02); K.ch.glowCol = 'rgba(255,255,255,0.25)'; K.ch.hair = K.hair; K.ch.hairCol = K.col; });
const teacher = makeChar(false); teacher.hair = 'bald'; teacher.glasses = true; teacher.whistle = true; teacher.glowCol = 'rgba(255,255,255,0.25)'; setBulk(teacher, 0.05);
const ALL = [hero, old, teacher, ...KIDS.map(k => k.ch)];
const BULLY = [0, 1, 2].map(i => KIDS[i].ch), GIRLS = [3, 4, 5].map(i => KIDS[i].ch);
function reset() { for (const c of ALL) { c.root.visible = false; c.grey = 0; c.tag = null; c.phoneOn = false; c.book = false; c.dumb = false; c.inBed = false; c.bruise = 0; c.prop = null; c.bar = null; c.fat = 0; c.alpha = 1; c.shock = 0; c.sweat = 0; } }
const show = (c) => (c.root.visible = true, c);
const W0 = () => CUR.x0;
function stand(c, x, z, pose, fwd = [0, 0, 1]) { show(c); applyPose(c, pose); standAt(c, [W0() + x, 0, z], fwd); }
function sitAt(c, x, y, z, pose, fwd = [0, 0, -1]) { show(c); applyPose(c, pose); orient(c, fwd); pelvisAt(c, [W0() + x, y, z]); }
const handsMid = c => { c.root.updateMatrixWorld(true); c.arms.L.hand.getWorldPosition(V3); c.arms.R.hand.getWorldPosition(V4); return V3.clone().add(V4).multiplyScalar(0.5); };
function hangFrom(c, bar, u, t, shake = 0) { show(c); const p = mixPose(HANG, TOPP, u); if (shake) { p.head += Math.sin(t * 43) * 0.05 * shake; p.lean += Math.sin(t * 29) * 0.03 * shake; }
  applyPose(c, p); orient(c, [1, 0, 0]); c.root.position.set(0, 0, 0); const m = handsMid(c); c.root.position.set(W0() + bar.x - m.x, bar.y - 0.01 - m.y, bar.z - m.z); }
const cyc = u => u < 0.45 ? ease(u / 0.45) : (u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45));

// ---------- story data ----------
const BEATS = [['home', 'mew', 'MEWING + POSTURE', 'JAN'], ['gym', 'card', 'JOINED A GYM', 'JAN'], ['gym', 'tread', 'CARDIO', 'FEB'], ['home', 'cook', 'NO MORE JUNK FOOD', 'FEB'],
  ['gym', 'squat', 'SQUATS', 'MAR'], ['alley', 'run', '5 AM RUNS', 'MAR', 'dawn'], ['home', 'sleep', '8 HOURS OF SLEEP', 'APR'], ['gym', 'bench', 'BENCH PRESS', 'APR'],
  ['home', 'skin', 'SKINCARE + WATER', 'MAY'], ['gym', 'pull', 'PULL-UPS', 'JUN'], ['alley', 'run', 'RAIN? STILL RUNS.', 'JUL', 'rain'], ['gym', 'curl', 'CURLS', 'AUG'],
  ['gym', 'push', 'PUSH-UPS', 'SEP'], ['home', 'hair', 'NEW HAIRCUT', 'SEP'], ['gym', 'squat', 'HEAVIER.', 'OCT'], ['alley', 'run', 'COLD? STILL RUNS.', 'NOV', 'night'], ['gym', 'pull', 'NO DAYS OFF.', 'DEC']];
const mu = t => prog(t, D1, 68);
function body(t) { if (t < D1) return [1, 0]; if (t < 68) { const u = ease(mu(t)); return [1 - 0.95 * u, 0.6 * u]; } if (t < D2) return [0.05, 0.6]; return [0, 0.74]; }
const kgAt = t => t < D1 ? 118 : t < 68 ? Math.round(lerp(118, 82, ease(mu(t)))) : t < D2 ? 82 : 78;
const dayAt = t => t < D1 ? 0 : t < 68 ? Math.round(1 + 329 * mu(t)) : t < D2 ? Math.round(lerp(331, 364, prog(t, 68, 74))) : 365;

let bubbles = [], fx = [], REFL = false;
const say = (c, s, col, t, a, b) => { if (t > a && t < b) bubbles.push([c, s, col, prog(t, a, a + 0.15) * (1 - prog(t, b - 0.15, b))]); };
function heroLook(t) { const [f, b] = body(t); hero.fat = f; setBulk(hero, b); hero.hair = t < 34 + 13 * SEG + 1 ? 'messy' : 'fade'; }

function story(t) {
  reset(); bubbles = []; fx = []; REFL = false; heroLook(t);
  let cam;
  // ===== CLASS 0-8 =====
  if (t < 8) { useSet('class');
    sitAt(hero, 0.75, 0.57, -1.2, breathe(SIT_SHAME, t)); hero.bruise = 0;
    const seats = [[-0.75, 0.6], [0.75, 0.6], [2.2, 0.6], [-0.75, -1.2], [2.2, -1.2], [-2.2, 0.6]];
    KIDS.forEach((K, i) => { const [x, z] = seats[i]; const d = dirTo([x, 0, z], [0.75, 0, -1.2]); sitAt(K.ch, x, 0.57, z, breathe(i % 2 ? SIT_LAUGH(t + i) : SIT_POINT(t + i), t + i), [d[0], 0, d[2] || 0.01]); });
    say(KIDS[0].ch, 'OINK OINK!', '#ffffff', t, 1.0, 3.6); say(KIDS[4].ch, 'HE NEEDS TWO CHAIRS!', '#ffffff', t, 3.8, 6.0); say(KIDS[1].ch, 'SAVE SOME FOOD FOR US!', '#ffffff', t, 5.8, 7.9);
    if (t > 2.9 && t < 3.6) fx.push(['ball', KIDS[1].ch, hero, prog(t, 2.9, 3.4)]); if (t > 3.4 && t < 3.9) fx.push(['pow', hero, prog(t, 3.4, 3.9)]);
    const u = ease(prog(t, 4.5, 8)); cam = { cp: [lerp(3.6, 2.6, u), lerp(2.3, 1.8, u), lerp(-2.7, -2.4, u)], look: [lerp(0.2, 0.75, u), lerp(0.8, 0.95, u), lerp(-0.1, -1.1, u)], fov: lerp(60, 50, u), zf: 1 };
  }
  // ===== PE HALL 8-15.5 =====
  else if (t < 15.5) { useSet('hall'); drawScaleOnce('118');
    if (t < 13.4) stand(hero, 0, -0.4, breathe(SHAME, t), [0, 0, 1]); else { applyPose(show(hero), gaitPose(t * 6, false)); standAt(hero, [W0() + lerp(0, -3.2, prog(t, 13.4, 15.5)), 0, lerp(-0.4, 0.6, prog(t, 13.4, 14))], [-1, 0, 0.3]); hero.sweat = 1; }
    stand(teacher, -1.15, -0.1, breathe(t > 11.2 ? POINT : CLIP, t), dirTo([-1.15, 0, -0.1], [0, 0, -0.4])); teacher.prop = 'clip';
    KIDS.forEach((K, i) => { const x = 1.0 + i * 0.55, z = 0.3 + (i % 2) * 0.35; stand(K.ch, x, z, breathe([LAUGHB(t + i), BELLYL(t + i), POINT][i % 3], t + i), dirTo([x, 0, z], [0, 0, -0.4])); });
    say(teacher, '118 KG?!', '#ffffff', t, 9.2, 11.0); say(teacher, 'RUN A LAP... IF YOU CAN.', '#ffffff', t, 11.2, 13.8); say(KIDS[2].ch, 'HAHAHA!', '#ffffff', t, 12.0, 14.5);
    cam = t < 9.0 ? { cp: [0.8, 1.6, 4.2], look: [0.6, 1.0, -0.3], fov: 50 } : t < 10.6 ? { cp: [0.5, 1.55, 2.4], look: [0, 1.05, -0.6], fov: 46, zf: 1 } : { cp: [lerp(0.4, -0.4, prog(t, 10.6, 15.5)), 1.6, 4.0], look: [0.2, 1.0, -0.2], fov: 52 };
  }
  // ===== ALLEY 15.5-24 =====
  else if (t < 24) { useSet('alley', 'dusk');
    const B = BULLY; hero.bruise = clamp(prog(t, 17.5, 19.6) * 1.2);
    let hx = 0.2, hz = 0.5;
    if (t < 17.2) { hx = lerp(-3, 0.2, prog(t, 15.5, 17.2)); applyPose(show(hero), gaitPose(t * 6, false)); standAt(hero, [W0() + hx, 0, hz], [1, 0, 0]); }
    else if (t < 19.3) { const p = t < 18.2 ? mixPose(STAND, STUMBLE, prog(t, 17.4, 17.6)) : t < 19.1 ? mixPose(STUMBLE, SHAME, prog(t, 18.3, 18.6)) : STUMBLE; stand(hero, 0.2 - 0.3 * prog(t, 17.4, 17.7), hz, p, [1, 0, 0.3]); }
    else { show(hero); applyPose(hero, mixPose(STUMBLE, DOWN, ease(prog(t, 19.3, 19.7)))); orient(hero, [0.6, 0, 0.8]); pelvisAt(hero, [W0() - 0.1, lerp(0.45, 0.13, ease(prog(t, 19.3, 19.7))), hz]); }
    const away = prog(t, 21.6, 24); const ex = x => x + away * 6;
    stand(B[0], ex(1.0), 0.5, t < 21.6 ? (t > 17.3 && t < 18.0 ? SHOVE(prog(t, 17.3, 17.5)) : t > 19.6 ? LAUGHB(t) : breathe(CROSS, t)) : gaitPose(t * 6, false), away > 0 ? [1, 0, 0] : [-1, 0, 0]);
    stand(B[1], ex(0.55), -0.35, t < 21.6 ? (t > 18.1 && t < 18.8 ? PUNCH(prog(t, 18.1, 18.25)) : t > 19.6 ? BELLYL(t) : breathe(STAND, t)) : gaitPose(t * 6 + 1, false), away > 0 ? [1, 0, 0] : dirTo([0.55, 0, -0.35], [0.2, 0, 0.5]));
    stand(B[2], ex(t < 18.8 ? 2.6 : 0.75), 1.25, t < 21.6 ? (t > 18.9 && t < 19.5 ? KICK(prog(t, 18.9, 19.05)) : t > 19.6 ? POINT : breathe(STAND, t)) : gaitPose(t * 6 + 2, false), away > 0 ? [1, 0, 0] : dirTo([0.75, 0, 1.25], [0.2, 0, 0.5]));
    say(B[0], 'WHERE YOU GOING, FATTY?', '#ffffff', t, 16.0, 17.4); say(B[2], 'SEE YOU TOMORROW!', '#ffffff', t, 19.8, 21.8);
    for (const h of [17.45, 18.2, 19.0]) if (t > h && t < h + 0.45) fx.push(['pow', hero, prog(t, h, h + 0.45)]);
    cam = t < 21.6 ? { cp: [0.5, 1.6, 4.4], look: [0.4, 0.95, 0.3], fov: 50 } : { cp: [lerp(0.6, 0.1, prog(t, 21.6, 24)), lerp(1.2, 0.9, prog(t, 21.6, 24)), lerp(3.0, 2.0, prog(t, 21.6, 24))], look: [0, 0.55, 0.5], fov: 45 };
  }
  // ===== MIRROR 24-29 =====
  else if (t < 29) { useSet('home', 'night'); hero.bruise = 1; stand(hero, -0.4, -1.55, breathe(t < 26 ? TOUCHF : SHAME, t), [0, 0, -1]); REFL = true;
    say(hero, 'WHY ME?', '#ffffff', t, 25.0, 27.0); say(hero, 'WHAT IF I CHANGE?', RED, t, 27.1, 29.0);
    const u = ease(prog(t, 24, 29)); cam = { cp: [lerp(0.5, 0.2, u), 1.7, lerp(0.9, 0.2, u)], look: [-0.45, 1.45, -2.55], fov: 50 };
  }
  // ===== PHONE 29-34 =====
  else if (t < D1) { useSet('home', 'night'); hero.bruise = 0.8; sitAt(hero, 2.9, 0.66, -0.5, breathe(PHONE_SIT, t), [0, 0, 1]); hero.phoneOn = true;
    cam = { cp: [2.3, 1.35, 1.7], look: [2.9, 0.95, -0.5], fov: 50 };
  }
  // ===== MONTAGE 34-68 =====
  else if (t < 68) { const i = Math.min(16, Math.floor((t - D1) / SEG)), lt = t - D1 - i * SEG, [set, act, , , mood] = BEATS[i]; useSet(set, mood || (set === 'home' ? (act === 'sleep' ? 'night' : 'day') : undefined)); hero.bruise = clamp(0.6 - mu(t) * 3);
    if (set === 'gym') hero.sweat = 1;
    if (act === 'mew' || act === 'skin' || act === 'hair') { stand(hero, -0.4, -1.55, breathe(act === 'mew' ? MEW : act === 'skin' ? (lt < 1 ? TOUCHF : DRINK) : TOUCHF, t), [0, 0, -1]); REFL = true; if (act === 'skin' && lt >= 1) hero.prop = 'bottle';
      if (act === 'hair' && lt > 0.8 && lt < 1.3) fx.push(['spark', hero, prog(lt, 0.8, 1.3)]); if (act === 'hair') hero.hair = lt < 0.9 ? 'messy' : 'fade';
      cam = { cp: [0.9, 1.6, lerp(-0.2, -0.5, lt / SEG)], look: [-0.45, 1.4, -2.3], fov: 48 }; }
    else if (act === 'cook') { stand(hero, -2.7, -1.55, breathe(HOLDF, t), [0, 0, 1]); hero.prop = 'salad'; fx.push(['nopizza', hero, 1]); cam = { cp: [-1.9, 1.6, 0.9], look: [-2.7, 1.1, -1.6], fov: 48 }; }
    else if (act === 'sleep') { show(hero); applyPose(hero, SLEEP); orient(hero, [0, 1, 0], [0, 0, -1]); pelvisAt(hero, [W0() + 2.9, 0.68, -1.0]); fx.push(['zzz', hero, lt]); cam = { cp: [1.5, 1.9, 1.0], look: [2.9, 0.7, -1.3], fov: 48 }; }
    else if (act === 'card') { stand(hero, 0.5, 0.8, breathe(CARD, t), [0, 0, 1]); hero.prop = 'card'; cam = { cp: [0.7, 1.45, 3.1], look: [0.45, 1.15, 0.6], fov: 46 }; }
    else if (act === 'tread') { applyPose(show(hero), gaitPose(t * 10, true)); standAt(hero, [W0() + GYM.TREAD[0], GYM.TREAD[1], GYM.TREAD[2]], [0, 0, -1]); cam = { cp: [-1.0, 1.4, 2.9], look: [-2.6, 1.0, 1.1], fov: 48 }; }
    else if (act === 'squat') { const c = 0.5 - 0.5 * Math.cos(lt * Math.PI * 2 / 1.0); applyPose(show(hero), mixPose(RACK, SQ_BOT, c)); standAt(hero, [W0() + 3.1, 0, 0.5], [0, 0, 1]); hero.bar = i > 10 ? 2 : 1; cam = { cp: [3.6, 1.45, 3.1], look: [3.1, 0.95, 0.5], fov: 48 }; }
    else if (act === 'bench') { const c = 0.5 - 0.5 * Math.cos(lt * Math.PI * 2 / 1.0); show(hero); applyPose(hero, mixPose(BENCH_U, BENCH_D, c)); orient(hero, [0, 1, 0], [0, 0, -1]); pelvisAt(hero, [W0() + GYM.BENCH[0], GYM.BENCH[1], GYM.BENCH[2] + 0.35]); hero.bar = 1; cam = { cp: [1.8, 1.5, 1.3], look: [0.2, 0.75, -0.4], fov: 48 }; }
    else if (act === 'pull') { const u = cyc((lt / 1.0) % 1); hangFrom(hero, GYM.PULL, u, t, i === 16 ? 0.5 : 0); cam = { cp: [-1.1, 1.75, 2.0], look: [-2.6, 1.55, -1.1], fov: 50 }; }
    else if (act === 'curl') { const c = 0.5 - 0.5 * Math.cos(lt * Math.PI * 2 / 0.9); stand(hero, 2.4, -1.3, mixPose(CURL_DOWN, CURL_UP, c), [0, 0, 1]); hero.dumb = true; cam = { cp: [2.0, 1.4, 1.2], look: [2.4, 1.05, -1.3], fov: 48 }; }
    else if (act === 'push') { const c = 0.5 - 0.5 * Math.cos(lt * Math.PI * 2 / 0.9); show(hero); applyPose(hero, mixPose(PUSH_TOP, PUSH_BOT, c)); const a = lerp(0.2, 0.08, c); orient(hero, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]); pelvisAt(hero, [W0() + 1.4, lerp(0.36, 0.2, c), 1.0]); cam = { cp: [2.0, 0.9, 2.9], look: [1.6, 0.35, 1.0], fov: 48 }; }
    else if (act === 'run') { const x = lerp(-3.5, 3.5, lt / SEG); applyPose(show(hero), gaitPose(t * 11, true)); standAt(hero, [W0() + x, 0, 0.8], [1, 0, 0]); cam = { cp: [x - 0.8, 1.15, 4.0], look: [x + 0.4, 1.0, 0.8], fov: 48 }; if (mood === 'rain') fx.push(['rain', null, 1]); if (mood === 'night') fx.push(['breath', hero, lt]); }
  }
  // ===== LOW POINT 68-74 =====
  else if (t < D2) { useSet('gym'); hero.sweat = 1;
    if (t < 71) { sitAt(hero, 0.2, 0.62, 0.15, breathe(SIT_REST, t), [0, 0, 1]); cam = { cp: [0.75, 1.25, 2.3], look: [0.2, 0.85, 0.1], fov: 48 };
      if (t > 69.6) fx.push(['memory', null, prog(t, 69.6, 70.9)]); }
    else { const lt = t - 71; const u = cyc((lt / 1.3) % 1); hangFrom(hero, GYM.PULL, u * (lt > 2.0 ? 0.6 + 0.4 * prog(lt, 2.0, 2.7) : 1), t, 1); cam = { cp: [-1.7, 1.9, 0.6], look: [-2.6, 1.85, -1.1], fov: 46 }; }
  }
  // ===== FINAL 74-90 =====
  else { useSet('class'); hero.hair = 'fade';
    const seats = [[-0.75, 0.6], [0.75, 0.6], [2.2, 0.6], [-0.75, -1.2], [2.2, -1.2], [-2.2, 0.6]];
    KIDS.forEach((K, i) => { const [x, z] = seats[i]; const girl = i >= 3;
      if (girl && t > 81.8) { const ord = i - 3, t0 = 81.8 + ord * 0.35; const tx = [0.9, 1.25, 0.55][ord], tz = [-1.55, -1.2, -1.25][ord];
        const u = ease(prog(t, t0, t0 + 1.0)); const px = lerp(x, tx, u), pz = lerp(z, tz, u); const wlk = u > 0 && u < 1; const fw = dirTo([px, 0, pz], [1.8, 0, -2.3]);
        stand(K.ch, px, pz, wlk ? gaitPose(t * 7 + i, false) : FLIRT(t + i), fw); if (t > 85.4) K.ch.grey = 0.25 * prog(t, 85.4, 86); }
      else { const d = dirTo([x, 0, z], [1.8, 0, -2.3]); sitAt(K.ch, x, 0.57, z, t < 81.8 ? breathe(SIT_SHOCK, t + i) : (i < 3 ? breathe(SIT_SHAME, t + i) : breathe(SIT_SHOCK, t + i)), [d[0], 0, d[2] || -0.01]); if (i < 3 && t > 81.8) K.ch.grey = 0.75 * prog(t, 81.8, 82.4); } });
    stand(teacher, -2.4, -2.6, breathe(SHOCK(t), t), dirTo([-2.4, 0, -2.6], [1.8, 0, -2.3]));
    if (t < 75.6) { const u = prog(t, 74, 75.6); applyPose(show(hero), gaitPose(t * 6, false)); standAt(hero, [W0() + lerp(4.0, 1.8, u), 0, -2.3], [-1, 0, 0]); }
    else if (t < 85.2) stand(hero, 1.8, -2.3, breathe(t > 78 && t < 81.6 ? STAND : CROSS, t), [lerp(-1, 0, prog(t, 75.6, 76.0)), 0, lerp(0, 1, prog(t, 75.6, 76.0))]);
    else if (t < 86.4) stand(hero, 1.8, -2.3, STOP, [0, 0, 1]);
    else { const u = prog(t, 86.4, 89.5); applyPose(show(hero), gaitPose(t * 6, false)); standAt(hero, [W0() + lerp(1.8, 4.1, u), 0, -2.3], [1, 0, 0]); }
    if (t > 78 && t < 81.6) { const a = prog(t, 78, 78.3); show(old); old.fat = 1; setBulk(old, 0); old.hair = 'messy'; old.bruise = 1; old.alpha = a; old.glowCol = 'rgba(255,255,255,0.15)'; applyPose(old, breathe(SHAME, t)); standAt(old, [W0() + 0.7, 0, -2.3], [0, 0, 1]);
      KIDS.forEach(K => K.ch.root.visible = false); teacher.root.visible = false; }
    say(KIDS[3].ch, 'WHO IS THAT?!', '#ffffff', t, 75.8, 78.0); say(KIDS[0].ch, 'NO WAY... IS THAT HIM?!', '#ffffff', t, 76.4, 78.0);
    say(KIDS[3].ch, 'HEY... YOU LOOK GREAT.', '#ff7eb6', t, 82.5, 83.9); say(KIDS[4].ch, 'WANNA HANG OUT?', '#ff7eb6', t, 83.9, 85.3); say(hero, 'NO THANKS.', RED, t, 85.3, 87.6);
    if (t > 82 && t < 85.6) fx.push(['hearts', null, t]);
    cam = t < 76.4 ? { cp: [0.3, 1.9, 3.0], look: [1.4, 1.15, -2.2], fov: 56, zf: 1 }
      : t < 78 ? { cp: [1.6, 1.0, -0.4], look: [1.8, 1.2, -2.3], fov: 52, zf: 1 }
      : t < 81.6 ? { cp: [1.25, 1.3, 1.4], look: [1.25, 1.05, -2.3], fov: 48, zf: 1 }
      : t < 86.4 ? { cp: [3.3, 2.1, 0.6], look: [1.4, 1.0, -1.9], fov: 60, zf: 1 }
      : { cp: [lerp(0.6, 1.4, prog(t, 86.4, 90)), 1.7, 2.2], look: [2.6, 1.15, -2.1], fov: 52 };
  }
  const zf = cam.zf || 1.5; cam.cp = cam.cp.map((v, i) => cam.look[i] + (v - cam.look[i]) * zf);
  cam.cp = [cam.cp[0] + W0(), cam.cp[1], cam.cp[2]]; cam.look = [cam.look[0] + W0(), cam.look[1], cam.look[2]];
  return cam;
}
let scaleKey = ''; function drawScaleOnce(s) { if (scaleKey !== s) { scaleKey = s; drawScale(s); } }

// ---------- per-character 2D extras (hair, bruises, props) ----------
window.EXTRA = (c, P, r, k, ol) => {
  const H0 = P.head, gr = c.grey > 0.5; const hc = gr ? '#4a4d53' : (c.hairCol || '#1a1b20');
  octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol;
  const cap = (a0, a1, rr = r) => { octx.beginPath(); octx.arc(H0.x, H0.y, rr + ol * 0.3, a0, a1); octx.closePath(); };
  if (c.hair === 'messy') { octx.fillStyle = '#2a1d16'; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.4, Math.PI * 1.02, Math.PI * 1.98); for (let i = 0; i <= 6; i++) { const x = H0.x + r * (0.95 - i * 0.32), y = H0.y - r * (0.1 + (i % 2) * 0.22); octx.lineTo(x, y); } octx.closePath(); octx.fill(); octx.stroke(); }
  if (c.hair === 'fade') { octx.fillStyle = '#c9ccd2'; cap(Math.PI * 1.05, Math.PI * 1.95); octx.fill(); octx.fillStyle = '#1a1b20'; octx.beginPath(); octx.ellipse(H0.x - r * 0.05, H0.y - r * 0.72, r * 0.78, r * 0.38, -0.08, 0, 7); octx.fill(); octx.stroke(); }
  if (c.hair === 'cap') { octx.fillStyle = hc; cap(Math.PI, Math.PI * 2); octx.fill(); octx.stroke(); octx.beginPath(); octx.ellipse(H0.x + r * 0.75, H0.y - r * 0.05, r * 0.55, r * 0.12, 0, 0, 7); octx.fill(); octx.stroke(); }
  if (c.hair === 'spike') { octx.fillStyle = hc; octx.beginPath(); octx.moveTo(H0.x - r, H0.y - r * 0.1); for (let i = 0; i < 6; i++) { const a = Math.PI * (1.05 + i * 0.18); octx.lineTo(H0.x + Math.cos(a) * r * 1.45, H0.y + Math.sin(a) * r * 1.45); octx.lineTo(H0.x + Math.cos(a + 0.28) * r, H0.y + Math.sin(a + 0.28) * r); } octx.closePath(); octx.fill(); octx.stroke(); }
  if (c.hair === 'buzz') { octx.fillStyle = hc; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, Math.PI * 1.15, Math.PI * 1.85); octx.quadraticCurveTo(H0.x, H0.y - r * 0.4, H0.x + Math.cos(Math.PI * 1.15) * r, H0.y + Math.sin(Math.PI * 1.15) * r); octx.fill(); octx.stroke(); }
  if (c.hair === 'pony' || c.hair === 'long' || c.hair === 'buns') { octx.fillStyle = hc;
    if (c.hair === 'long') { octx.beginPath(); octx.arc(H0.x, H0.y, r * 1.1, Math.PI * 0.9, Math.PI * 2.1); octx.quadraticCurveTo(H0.x + r * 1.25, H0.y + r * 0.9, H0.x + r * 0.95, H0.y + r * 1.45); for (let i = 0; i <= 6; i++) octx.lineTo(H0.x + r * (0.95 - i * 0.32), H0.y + r * (1.45 - (i % 2) * 0.18)); octx.quadraticCurveTo(H0.x - r * 1.25, H0.y + r * 0.9, H0.x - r * 1.08, H0.y + r * 0.35); octx.closePath(); octx.fill(); octx.stroke(); }
    if (c.hair === 'pony') { octx.beginPath(); octx.ellipse(H0.x - r * 1.15, H0.y + r * 0.2, r * 0.32, r * 0.75, 0.4, 0, 7); octx.fill(); octx.stroke(); }
    if (c.hair === 'buns') for (const s of [-1, 1]) { octx.beginPath(); octx.arc(H0.x + s * r * 0.7, H0.y - r * 0.85, r * 0.38, 0, 7); octx.fill(); octx.stroke(); }
    octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.4, Math.PI * 1.0, Math.PI * 2.0); octx.quadraticCurveTo(H0.x + r * 0.3, H0.y - r * 0.15, H0.x - r * 0.1, H0.y - r * 0.35); octx.quadraticCurveTo(H0.x - r * 0.6, H0.y - r * 0.05, H0.x - r - ol * 0.4, H0.y); octx.fill(); octx.stroke();
    octx.fillStyle = '#ff7eb6'; octx.beginPath(); octx.arc(H0.x + r * 0.55, H0.y - r * 0.75, r * 0.14, 0, 7); octx.fill(); }
  if (c.hair === 'bald') { octx.fillStyle = '#6e6e74'; for (const s of [-1, 1]) { octx.beginPath(); octx.ellipse(H0.x + s * r * 0.9, H0.y - r * 0.05, r * 0.2, r * 0.38, 0, 0, 7); octx.fill(); } }
  if (c.glasses) { octx.lineWidth = Math.max(2, ol * 0.8); for (const s of [-0.32, 0.38]) { octx.beginPath(); octx.arc(H0.x + s * r + r * 0.2, H0.y - r * 0.05, r * 0.26, 0, 7); octx.stroke(); } }
  if (c.whistle) { octx.strokeStyle = '#ff2a3d'; octx.lineWidth = Math.max(2, ol * 0.6); octx.beginPath(); octx.moveTo(P.neck.x - r * 0.4, P.neck.y); octx.lineTo(lerp(P.neck.x, P.pel.x, 0.3), lerp(P.neck.y, P.pel.y, 0.3)); octx.lineTo(P.neck.x + r * 0.4, P.neck.y); octx.stroke(); octx.fillStyle = '#d0d4da'; octx.strokeStyle = DARK; octx.beginPath(); octx.roundRect(lerp(P.neck.x, P.pel.x, 0.3) - r * 0.15, lerp(P.neck.y, P.pel.y, 0.3), r * 0.35, r * 0.2, r * 0.08); octx.fill(); octx.stroke(); }
  if (c.bruise > 0) { octx.globalAlpha *= c.bruise; for (const [dx, dy, rr, col] of [[0.35, 0.05, 0.28, '#6a3fa0'], [-0.4, 0.3, 0.2, '#3f5fb0'], [0.1, 0.55, 0.16, '#7a3f8f']]) { const g = octx.createRadialGradient(H0.x + dx * r, H0.y + dy * r, 0, H0.x + dx * r, H0.y + dy * r, rr * r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(90,60,140,0)'); octx.fillStyle = g; octx.beginPath(); octx.arc(H0.x + dx * r, H0.y + dy * r, rr * r, 0, 7); octx.fill(); }
    octx.save(); octx.translate(H0.x - r * 0.3, H0.y - r * 0.45); octx.rotate(-0.5); octx.fillStyle = '#f2d2a9'; octx.strokeStyle = DARK; octx.lineWidth = Math.max(2, ol * 0.6); octx.beginPath(); octx.roundRect(-r * 0.32, -r * 0.1, r * 0.64, r * 0.2, r * 0.08); octx.fill(); octx.stroke(); octx.restore(); }
  octx.restore();
  // held props
  const hR = P.hR, hL = P.hL; octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol;
  if (c.prop === 'clip') { octx.translate(hL.x, hL.y - 0.06 * k); octx.rotate(-0.2); octx.fillStyle = '#b07a45'; octx.fillRect(-0.09 * k, -0.12 * k, 0.18 * k, 0.24 * k); octx.strokeRect(-0.09 * k, -0.12 * k, 0.18 * k, 0.24 * k); octx.fillStyle = '#fff'; octx.fillRect(-0.07 * k, -0.09 * k, 0.14 * k, 0.19 * k); }
  if (c.prop === 'card') { octx.translate(hR.x, hR.y - 0.05 * k); octx.rotate(-0.15); octx.fillStyle = '#111'; octx.beginPath(); octx.roundRect(-0.12 * k, -0.075 * k, 0.24 * k, 0.15 * k, 0.015 * k); octx.fill(); octx.strokeStyle = RED; octx.stroke(); octx.fillStyle = RED; octx.font = `900 ${Math.round(0.05 * k)}px Inter`; octx.textAlign = 'center'; octx.fillText('IRON HOUSE', 0, -0.005 * k); octx.fillStyle = '#fff'; octx.font = `800 ${Math.round(0.03 * k)}px Inter`; octx.fillText('MEMBER', 0, 0.045 * k); }
  if (c.prop === 'bottle') { octx.translate(hR.x, hR.y); octx.rotate(2.6); octx.fillStyle = 'rgba(140,200,255,.9)'; octx.beginPath(); octx.roundRect(-0.035 * k, -0.02 * k, 0.07 * k, 0.2 * k, 0.02 * k); octx.fill(); octx.stroke(); octx.fillStyle = '#2e6fb0'; octx.fillRect(-0.025 * k, -0.05 * k, 0.05 * k, 0.03 * k); }
  if (c.prop === 'salad') { const m = { x: (hL.x + hR.x) / 2, y: (hL.y + hR.y) / 2 }; octx.translate(m.x, m.y - 0.03 * k); octx.fillStyle = '#3fa34d'; octx.beginPath(); octx.arc(0, -0.02 * k, 0.1 * k, Math.PI, 0); octx.fill(); octx.fillStyle = '#f2f2f2'; octx.beginPath(); octx.arc(0, -0.02 * k, 0.12 * k, 0, Math.PI); octx.fill(); octx.stroke(); octx.fillStyle = RED; octx.beginPath(); octx.arc(-0.03 * k, -0.07 * k, 0.022 * k, 0, 7); octx.fill(); octx.fillStyle = '#ffd24a'; octx.beginPath(); octx.arc(0.04 * k, -0.06 * k, 0.02 * k, 0, 7); octx.fill(); }
  octx.restore();
  if (c.bar) { c.arms.L.hand.getWorldPosition(V3); c.arms.R.hand.getWorldPosition(V4); const d = V4.clone().sub(V3).normalize(); const e = c.bar === 2 ? 0.62 : 0.55;
    const A = scrW(...V3.clone().addScaledVector(d, -(e - 0.05)).toArray()), B = scrW(...V4.clone().addScaledVector(d, e - 0.05).toArray()); octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.beginPath(); octx.moveTo(A.x, A.y); octx.lineTo(B.x, B.y); octx.stroke(); octx.strokeStyle = '#c8ccd4'; octx.lineWidth = 0.025 * k; octx.stroke();
    const n = c.bar === 2 ? 3 : 2; for (const [p, s] of [[A, -1], [B, 1]]) for (let j = 0; j < n; j++) { const off = j * 0.04 * k; const ang = Math.atan2(B.y - A.y, B.x - A.x); const px = p.x - Math.cos(ang) * off * s, py = p.y - Math.sin(ang) * off * s; octx.fillStyle = j === 0 ? '#d81e30' : '#16171b'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.8; octx.beginPath(); octx.ellipse(px, py, 0.035 * k, 0.17 * k, ang, 0, 7); octx.fill(); octx.stroke(); }
    octx.restore(); }
  if (c.sweat && c.fat < 0.9 || (c.sweat && c === hero)) { octx.save(); octx.fillStyle = 'rgba(150,210,255,.9)'; for (let i = 0; i < 3; i++) { const ph = ((T_ * 1.6 + i / 3) % 1); octx.globalAlpha = 1 - ph; const x = H0.x + (i - 1) * r * 0.9, y = H0.y - r * 0.2 + ph * r * 1.4; octx.beginPath(); octx.moveTo(x, y - r * 0.18); octx.quadraticCurveTo(x + r * 0.12, y, x, y + r * 0.06); octx.quadraticCurveTo(x - r * 0.12, y, x, y - r * 0.18); octx.fill(); } octx.restore(); }
};
let T_ = 0;

// ---------- 2D overlay helpers ----------
function drawBubbles() { if (CLEAN) return; for (const [ch, s, col, a] of bubbles) { if (a <= 0 || !ch.root.visible) continue; const q = scr(ch.neck, 0, 0.2, 0); const k = kAt(q); const fs = clamp(0.13 * k, 30, 46);
    octx.save(); octx.globalAlpha = a; octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '1px'; const w = octx.measureText(s).width + fs * 1.1, hh = fs * 1.7; const x = clamp(q.x, w / 2 + 24, W - w / 2 - 24), y = clamp(q.y - 0.62 * k, 530, H - 500);
    octx.fillStyle = 'rgba(255,255,255,.97)'; octx.strokeStyle = col === '#ffffff' ? DARK : col; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(x - w / 2, y - hh / 2, w, hh, hh / 2); octx.fill(); octx.stroke();
    const tx = clamp(q.x, x - w / 2 + 30, x + w / 2 - 30); octx.beginPath(); octx.moveTo(tx - 12, y + hh / 2 - 2); octx.lineTo(tx, y + hh / 2 + 22); octx.lineTo(tx + 12, y + hh / 2 - 2); octx.fill();
    octx.fillStyle = col === '#ffffff' ? DARK : col; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, x, y + 2); octx.restore(); } }
function heart(x, y, s, col) { octx.save(); octx.translate(x, y); octx.scale(s, s); octx.fillStyle = col; octx.beginPath(); octx.moveTo(0, 6); octx.bezierCurveTo(-14, -4, -8, -16, 0, -8); octx.bezierCurveTo(8, -16, 14, -4, 0, 6); octx.fill(); octx.restore(); }
function drawFx(t) { for (const f of fx) { const [kind, c, u] = f;
  if (kind === 'ball') { const A = scr(f[1].arms.R.hand), B = scr(f[2].neck, 0, 0.2, 0); const x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u) - Math.sin(u * Math.PI) * 120; octx.save(); octx.fillStyle = '#f4f4f0'; octx.strokeStyle = DARK; octx.lineWidth = 4; octx.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 7, r = 22 + 6 * Math.sin(i * 2.7); octx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } octx.closePath(); octx.fill(); octx.stroke(); octx.restore(); }
  if (kind === 'pow') { const q = scr(c.neck, 0.0, 0.15, 0); const k = kAt(q); const s = lerp(0.4, 1.2, easeOut(u)); octx.save(); octx.globalAlpha = 1 - u; octx.translate(q.x + 0.15 * k, q.y - 0.1 * k); octx.scale(s, s); octx.fillStyle = '#fff'; octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 7, r = i % 2 ? 40 : 95; octx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } octx.closePath(); octx.fill(); octx.stroke(); octx.restore(); }
  if (kind === 'spark') { const q = scr(c.neck, 0, 0.3, 0); octx.save(); octx.globalAlpha = 1 - u; octx.strokeStyle = '#fff'; octx.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * 7; octx.beginPath(); octx.moveTo(q.x + Math.cos(a) * 40, q.y + Math.sin(a) * 40); octx.lineTo(q.x + Math.cos(a) * (60 + 90 * u), q.y + Math.sin(a) * (60 + 90 * u)); octx.stroke(); } octx.restore(); }
  if (kind === 'zzz') { const q = scr(c.neck, 0, 0.25, 0); octx.save(); for (let i = 0; i < 3; i++) { const p = (u * 0.8 + i / 3) % 1; octx.globalAlpha = 1 - p; octx.fillStyle = '#9fb4ff'; octx.font = `900 ${40 + i * 14}px ${FONT}`; octx.fillText('Z', q.x + 30 + p * 80, q.y - 40 - p * 160); } octx.restore(); }
  if (kind === 'nopizza') { const q = scr(c.neck, 0.0, 0.2, 0.0); const x = q.x + 190, y = q.y - 120; octx.save(); octx.translate(x, y); octx.fillStyle = '#f2b84b'; octx.strokeStyle = DARK; octx.lineWidth = 5; octx.beginPath(); octx.moveTo(-50, -40); octx.lineTo(50, -40); octx.lineTo(0, 60); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = '#d0412b'; for (const [a, b] of [[-15, -20], [15, -15], [0, 10]]) { octx.beginPath(); octx.arc(a, b, 9, 0, 7); octx.fill(); }
    octx.strokeStyle = RED; octx.lineWidth = 12; octx.beginPath(); octx.arc(0, 0, 78, 0, 7); octx.stroke(); octx.beginPath(); octx.moveTo(-55, -55); octx.lineTo(55, 55); octx.stroke(); octx.restore(); }
  if (kind === 'rain') { octx.save(); octx.globalAlpha = 0.35; octx.strokeStyle = '#a9c3ff'; octx.lineWidth = 2.5; for (let i = 0; i < 160; i++) { const x = (rnd(i) * W + t * 300) % W, y = (rnd(i + 7) * H + t * 2600) % H; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 12, y + 50); octx.stroke(); } octx.restore(); }
  if (kind === 'breath') { const q = scr(c.neck, 0.2, 0.12, 0); octx.save(); const p = (u * 1.5) % 1; octx.globalAlpha = 0.5 * (1 - p); octx.fillStyle = '#e8eefc'; octx.beginPath(); octx.arc(q.x + 40 + p * 70, q.y - p * 20, 18 + p * 30, 0, 7); octx.fill(); octx.restore(); }
  if (kind === 'hearts') { for (let i = 0; i < 10; i++) { const p = ((t - 82) * 0.4 + rnd(i)) % 1; const x = 300 + rnd(i + 3) * 520, y = 1350 - p * 700; octx.save(); octx.globalAlpha = Math.sin(p * Math.PI) * 0.9; heart(x, y, 2.2 + rnd(i + 5) * 1.6, i % 2 ? '#ff7eb6' : '#ff4f8b'); octx.restore(); } }
  if (kind === 'memory') { octx.save(); const a = Math.sin(u * Math.PI); octx.globalAlpha = 0.9 * a; octx.font = `italic 900 54px ${FONT}`; octx.textAlign = 'center'; octx.fillStyle = '#9a9ea8'; octx.fillText('"SEE YOU TOMORROW, FATTY."', W / 2, 760); octx.font = `italic 800 40px ${FONT}`; octx.fillText('"RUN A LAP... IF YOU CAN."', W / 2, 840); octx.restore(); }
} }
function reflection(t) { if (!REFL) return; const M = HOME.mir, x0 = CUR.x0; const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => scrW(x0 + M.x + a * M.w / 2, M.y + b * M.h / 2, M.z + 0.02));
  // mirror twin: same pose, reflected position, facing back toward the hero
  old.root.visible = true; old.fat = hero.fat; setBulk(old, hero.bulk); old.hair = hero.hair; old.bruise = hero.bruise; old.prop = hero.prop; old.alpha = 0.8; old.glowCol = 'rgba(0,0,0,0)';
  old.root.quaternion.copy(hero.root.quaternion); old.root.rotateY(Math.PI); hero.root.position.clone(); old.root.position.set(hero.root.position.x, hero.root.position.y, 2 * M.z - hero.root.position.z);
  for (const s of ['L', 'R']) { old.arms[s].sho.quaternion.copy(hero.arms[s === 'L' ? 'R' : 'L'].sho.quaternion); }
  old.spine.quaternion.copy(hero.spine.quaternion); old.neck.quaternion.copy(hero.neck.quaternion);
  for (const s of ['L', 'R']) { const o = s === 'L' ? 'R' : 'L'; old.arms[s].sho.quaternion.copy(hero.arms[s].sho.quaternion); old.arms[s].el.quaternion.copy(hero.arms[s].el.quaternion); old.legs[s].hip.quaternion.copy(hero.legs[s].hip.quaternion); old.legs[s].knee.quaternion.copy(hero.legs[s].knee.quaternion); }
  old.pelvis.position.copy(hero.pelvis.position);
  octx.save(); octx.beginPath(); octx.moveTo(cs[0].x, cs[0].y); for (let i = 1; i < 4; i++) octx.lineTo(cs[i].x, cs[i].y); octx.closePath(); octx.clip(); drawSticks([old], null, t); octx.restore(); old.root.visible = false; }
function phoneUI(t) { if (t < 29.2 || t > D1 || CLEAN) return; const a = prog(t, 29.2, 29.5) * (1 - prog(t, 33.6, 33.78)); const s = lerp(0.85, 1, easeOut(prog(t, 29.2, 29.6)));
  octx.save(); octx.globalAlpha = a; octx.translate(W / 2, 900); octx.scale(s, s); const w = 620, h = 1000;
  octx.shadowColor = 'rgba(0,0,0,.7)'; octx.shadowBlur = 60; octx.fillStyle = '#0b0c10'; octx.beginPath(); octx.roundRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 70); octx.fill(); octx.shadowBlur = 0;
  octx.fillStyle = '#f5f6f8'; octx.beginPath(); octx.roundRect(-w / 2, -h / 2, w, h, 54); octx.fill(); octx.fillStyle = '#0b0c10'; octx.beginPath(); octx.roundRect(-70, -h / 2 + 18, 140, 34, 17); octx.fill();
  const L = -w / 2 + 40; octx.textAlign = 'left'; octx.textBaseline = 'middle';
  if (t < 32.7) { const q = 'how to change my body'; const n = Math.floor(q.length * prog(t, 29.6, 31.1)); octx.fillStyle = '#e4e6eb'; octx.beginPath(); octx.roundRect(L, -h / 2 + 100, w - 80, 80, 40); octx.fill();
    octx.fillStyle = '#16181d'; octx.font = `700 34px ${FONT}`; octx.fillText(q.slice(0, n) + (Math.floor(t * 3) % 2 && t < 31.2 ? '|' : ''), L + 32, -h / 2 + 141);
    const R = [['LOOKSMAXXING: the full glow-up guide', RED], ['Fat to fit in 1 year (real story)', '#16181d'], ['Is it too late to start at 16?', '#16181d'], ['How to stop being bullied', '#16181d']];
    R.forEach(([s, col], i) => { const ra = prog(t, 31.2 + i * 0.15, 31.4 + i * 0.15); if (ra <= 0) return; const y = -h / 2 + 260 + i * 150; octx.globalAlpha = a * ra; octx.fillStyle = i === 0 ? 'rgba(255,42,61,.08)' : '#fff'; octx.strokeStyle = i === 0 ? RED : '#d7dae0'; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(L, y - 55, w - 80, 120, 24); octx.fill(); octx.stroke();
      octx.fillStyle = col; octx.font = `${i === 0 ? 900 : 700} ${i === 0 ? 30 : 28}px ${FONT}`; const words = s.split(': '); octx.fillText(words[0] + (words[1] ? ':' : ''), L + 28, y - 12); if (words[1]) { octx.font = `600 26px ${FONT}`; octx.fillStyle = '#555a66'; octx.fillText(words[1], L + 28, y + 28); } });
    if (t > 32.3) { const u = prog(t, 32.3, 32.7); octx.globalAlpha = a * (1 - u); octx.strokeStyle = RED; octx.lineWidth = 8; octx.beginPath(); octx.arc(L + w - 150, -h / 2 + 265, 30 + 50 * u, 0, 7); octx.stroke(); } }
  else { octx.fillStyle = RED; octx.font = `900 54px ${FONT}`; octx.textAlign = 'center'; octx.fillText('LOOKSMAXXING', 0, -h / 2 + 150); octx.fillStyle = '#16181d'; octx.font = `800 30px ${FONT}`; octx.fillText('THE 1-YEAR PLAN', 0, -h / 2 + 210);
    ['SLEEP 8 HOURS', 'EAT CLEAN', 'TRAIN 5x A WEEK', 'SKIN + POSTURE', "DON'T QUIT"].forEach((s, i) => { const ra = prog(t, 32.8 + i * 0.12, 33.0 + i * 0.12); octx.globalAlpha = a * ra; const y = -h / 2 + 330 + i * 120; octx.strokeStyle = i === 4 ? RED : '#16181d'; octx.lineWidth = 5; octx.strokeRect(-w / 2 + 60, y - 28, 56, 56); octx.textAlign = 'left'; octx.fillStyle = i === 4 ? RED : '#16181d'; octx.font = `900 38px ${FONT}`; octx.fillText(s, -w / 2 + 150, y + 2); }); }
  octx.restore(); }
function pill(label, y, col, alpha = 1, scale = 1, fs = 52) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; const w = octx.measureText(label).width + fs * 1.3;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 3); octx.restore(); }
function cap(s, a, y, col = '#fff', size = 46) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : 'rgba(0,0,0,.9)'); }
const win = (t, a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b - 0.3, b));

window.renderFrame = function (t) {
  T_ = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const cam = story(t);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.09 * pulse(t, D2, 0.4); for (const h of [3.45, 17.45, 18.2, 19.0]) shk += 0.07 * pulse(t, h, 0.2); if (t > 34 && t < 68) shk += 0.03 * pulse((t - D1) % SEG, 0, 0.2); const kk = Math.floor(t * 60);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = CUR === GYM ? 0.6 : 0.35; composer.render(); HH = H; OFFY = 0;
  octx.drawImage(renderer.domElement, 0, 0, W, H);
  reflection(t);
  drawSticks(ALL, null, t); drawFx(t); drawBubbles();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  if (t > 21.6 && t < 24) overlay('#000', 0.3 * prog(t, 21.6, 23));
  if (t > 68 && t < 71) overlay('#100004', 0.12);
  phoneUI(t);
  if (!CLEAN) { const tg = octx.createLinearGradient(0, 0, 0, 560); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 560);
    const hy = TT ? 230 : 160, cy = hy + 150;
    let lbl, col = null; if (t < 24) lbl = 'SCHOOL. 118 KG'; else if (t < D1) lbl = 'DAY 0'; else if (t < D2) { const i = Math.min(16, Math.floor((t - D1) / SEG)); lbl = t < 68 ? `${BEATS[i][3]} · DAY ${dayAt(t)}` : `DAY ${dayAt(t)}`; col = RED; } else { lbl = '1 YEAR LATER'; col = RED; }
    pill(lbl, hy, col, prog(t, 0.05, 0.3), 1 + 0.12 * pulse(t, D1, 0.3) + 0.12 * pulse(t, D2, 0.3));
    if (t >= D1 && t < D2) text(`${kgAt(t)} KG`, W / 2, hy + 82, 34, 900, '#fff', 4, 1, 'center', 'rgba(0,0,0,.9)');
    cap('IN CLASS, THEY LAUGHED.', win(t, 0.3, 7.8), cy + 40);
    cap('THE TEACHER LAUGHED TOO.', win(t, 8.3, 15.3), cy + 40);
    cap('AFTER SCHOOL, IT GOT WORSE.', win(t, 15.7, 20.8), cy + 40);
    cap('THAT NIGHT HE LOOKED IN THE MIRROR.', win(t, 24.2, 28.9), cy + 40, '#fff', 40);
    if (t >= D1 && t < 68) { const i = Math.min(16, Math.floor((t - D1) / SEG)), lt = t - D1 - i * SEG; cap(BEATS[i][2], prog(lt, 0, 0.12) * (1 - prog(lt, 1.85, 2)), cy + 70, i === 16 ? RED : '#fff', 50); }
    cap('PLATEAU. 3 WEEKS. SAME WEIGHT.', win(t, 68.2, 71.0), cy + 70, '#fff', 42);
    cap('HE DIDN\'T STOP.', win(t, 71.1, 73.78), cy + 70, RED, 54);
    cap('SAME CLASS. NEW HIM.', win(t, 74.3, 77.9), cy + 40);
    if (t > 78 && t < 81.6) { const a = win(t, 78, 81.6); octx.save(); octx.globalAlpha = a; octx.fillStyle = RED; octx.fillRect(W / 2 - 3, 520, 6, 900); octx.restore();
      text('BEFORE', W * 0.25, 600, 58, 900, '#c9ccd2', 4, a, 'center', 'rgba(0,0,0,.9)'); text('118 KG', W * 0.25, 670, 44, 900, '#c9ccd2', 3, a, 'center', 'rgba(0,0,0,.9)');
      text('AFTER', W * 0.75, 600, 58, 900, RED, 4, a, 'center', REDA(.8)); text('78 KG', W * 0.75, 670, 44, 900, '#fff', 3, a, 'center', 'rgba(0,0,0,.9)'); }
    cap('HE DIDN\'T DO IT FOR THEM.', win(t, 86.8, 89.6), cy + 40, RED, 50);
  }
  overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.8 * pulse(t, D2, 0.3) + 0.5 * pulse(t, 78, 0.25) + 0.3 * pulse(t, 24, 0.2));
  overlay('#000', Math.max(prog(t, 89.2, 90), t < 0.1 ? 1 - t / 0.1 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
