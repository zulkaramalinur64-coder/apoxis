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
// ================= KIT: shared helpers for the chase videos =================
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.2, q.w.distanceTo(camera.position)));
const V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3();
const win = (t, a, b, f = 0.2) => prog(t, a, a + f) * (1 - prog(t, b - f, b));
let T_ = 0;
const M = (c, r = 0.8, f = false, ex = {}) => std(c, r, 0, { flatShading: f, ...ex });
const MET = (c, r = 0.45, m = 0.7, ex = {}) => std(c, r, m, ex);
const EM = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });
const TX = (w, h, f, rep) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const speck = (g, w, h, n, a = 0.2) => { for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const cracks = (g, w, h, n, col) => { g.strokeStyle = col; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } };
const at = (mesh, x, y, z, sh = true) => { mesh.position.set(x, y, z); mesh.castShadow = sh; mesh.receiveShadow = true; scene.add(mesh); return mesh; };
const bx = (w, h, d, mat, x, y, z, sh = true) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, sh);
function cylBetween(a, b, r0, r1, mat, seg = 10, par = scene) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function instance(geo, mat, list, sh = false) { const im = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[4] || 0, p[3] || 0, p[5] || 0); const s = p[6] || 1; o.scale.set(s * (p[8] || 1), s * (p[7] || 1), s * (p[9] || 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = sh; im.receiveShadow = true; scene.add(im); return im; }
const R = i => rnd(i * 1.37 + 0.11);
const UPV = new THREE.Vector3(0, 1, 0);
function ik2(a, b, l1, l2, pole, out) { const d = V4.copy(b).sub(a); let L = d.length(); const dir = d.divideScalar(L || 1); L = clamp(L, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = V5.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  out.copy(a).addScaledVector(dir, x).addScaledVector(p, h); return a.clone().addScaledVector(dir, L); }
function place(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = Math.max(0.01, a.distanceTo(b)); m.quaternion.setFromUnitVectors(UPV, V5.copy(b).sub(a).normalize()); }
function placeP(m, a, b, off, side) { place(m, a, b); m.scale.y *= 0.62; m.position.addScaledVector(side, off); }
const kf = (K, t, i = 1) => { for (let k = K.length - 2; k >= 0; k--) if (t >= K[k][0]) { const u = prog(t, K[k][0], K[k + 1][0]); return lerp(K[k][i], K[k + 1][i], u); } return K[0][i]; };
const TD = 1 / 120, TN = Math.ceil(41.5 / TD);
function smoothTable(fn, n = 24) { let a = new Float32Array(TN); for (let i = 0; i < TN; i++) a[i] = fn(i * TD); for (let pass = 0; pass < 2; pass++) { const b = Float32Array.from(a); for (let i = 0; i < TN; i++) { let s = 0, c = 0; for (let k = -n; k <= n; k++) { s += b[clamp(i + k, 0, TN - 1)]; c++; } a[i] = s / c; } } return a; }
const tb = (arr, t) => { const f = clamp(t, 0, 41.4) / TD, i = Math.floor(f); return lerp(arr[i], arr[Math.min(TN - 1, i + 1)], f - i); };
const arcY = (t, a, b, y0, y1, h) => { const u = prog(t, a, b); return lerp(y0, y1, u) + h * 4 * u * (1 - u); };
function gaitTable(xfn, stride) { const ph = new Float32Array(TN), sp = new Float32Array(TN); let p = 0; for (let i = 0; i < TN; i++) { const t = i * TD; const v = (xfn(t + TD) - xfn(t)) / TD; sp[i] = v; p += Math.abs(v) * TD / stride * Math.PI; ph[i] = p; } return { ph, sp }; }
// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.65)'; hero.glowK = 0.4; hero.acc = 'hero'; setBulk(hero, 0.1);
let CREW = [], ALL = [hero];
function makeCrew(list) { CREW = list.map(o => { const c = makeChar(false); c.acc = o.acc; c.tagTxt = o.tag; c.glowCol = 'rgba(255,255,255,0.2)'; setBulk(c, o.bulk || 0.08); return c; }); ALL = [hero, ...CREW]; return CREW; }
function reset() { for (const c of ALL) { c.root.visible = false; c.grey = 0; c.tag = null; c.alpha = 1; c.clipY = null; c.prop = null; } }
const show = c => (c.root.visible = true, c);
function runAt(c, x, z, pose, fwd = [1, 0, 0], y) { show(c); applyPose(c, pose); standAt(c, [x, y === undefined ? gY(x) : y, z], fwd); }
function pelAt(c, p, pose, fwd = [1, 0, 0], up = [0, 1, 0]) { show(c); applyPose(c, pose); orient(c, fwd, up); pelvisAt(c, p); }
function handsAt(c, hand, pose, up) { show(c); applyPose(c, pose); const L = Math.hypot(up[0], up[1]); const u = [up[0] / L, up[1] / L, 0]; orient(c, [u[1], -u[0], 0], u); c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true);
  c.arms.L.hand.getWorldPosition(V3); c.arms.R.hand.getWorldPosition(V4); c.root.position.set(hand[0] - (V3.x + V4.x) / 2, hand[1] - (V3.y + V4.y) / 2, hand[2] - (V3.z + V4.z) / 2); }

// ---------- poses ----------
const JUMP = { lean: 0.3, head: -0.15, L: [1.25, -1.6, 0.08], R: [0.35, -0.5, 0.08], aL: [1.1, 0.35, 0.5, 0], aR: [-0.7, 0.25, 0.7, 0] };
const runPose = (ph, k = 1, tired = 0) => { const p = gaitPose(ph, true); p.lean = lerp(0.12, 0.3, k) + 0.15 * tired; p.head = -0.1 + 0.3 * tired; return p; };
const walkPose = ph => { const p = gaitPose(ph, false); p.head = 0.05 * Math.sin(ph * 0.5); return p; };
const HANG = (sw, k = 0) => ({ lean: 0.05 - 0.15 * sw, head: -0.25, py: 0, L: [0.35 + 0.55 * sw + 1.1 * k, -0.35 - 0.6 * (1 - sw) - 1.6 * k, 0.12], R: [0.15 + 0.4 * sw + 1.1 * k, -0.7 - 0.4 * (1 - sw) - 1.6 * k, 0.12], aL: [2.95, 0.12, 0.08, 0], aR: [2.95, 0.12, 0.12, 0] });
const FLY = u => ({ lean: 0.25, head: -0.3, L: [lerp(0.6, 0.9, u), -0.4, 0.12], R: [lerp(-0.1, 0.5, u), lerp(-0.9, -0.6, u), 0.12], aL: [lerp(2.6, 2.9, u), 0.25, 0.1, 0], aR: [lerp(2.4, 2.9, u), 0.25, 0.1, 0] });
const SCARED = t => ({ lean: -0.05 + 0.03 * Math.sin(t * 45), head: 0.3, L: [0.12, -0.3, 0.02], R: [0.12, -0.3, 0.02], aL: [0.45, 0.4, 2.45, 0], aR: [0.45, 0.4, 2.45, 0] });
const SHOCK = { lean: -0.15, head: -0.05, L: [0.15, -0.1, 0.14], R: [-0.1, 0, 0.14], aL: [0.4, 0.4, 2.1, 0], aR: [0.4, 0.4, 2.1, 0] };
const HIDE = t => ({ lean: 0.45, head: 0.15 + 0.03 * Math.sin(t * 30), L: [1.7, -2.4, 0.25], R: [1.7, -2.4, 0.25], aL: [1.0, 0.25, 2.1, 0], aR: [1.0, 0.25, 2.1, 0] });
const LOOKBACK = { lean: 0.05, head: -0.1, L: [0.1, -0.05, 0.12], R: [-0.05, 0, 0.12], aL: [0.2, 0.3, 0.3, 0], aR: [0.2, 0.3, 0.3, 0] };
const PRONE = { lean: 0, head: -0.4, L: [0.1, -0.3, 0.12], R: [-0.1, -0.6, 0.12], aL: [2.6, 0.35, 0.3, 0], aR: [2.3, 0.4, 0.4, 0] };
const SLIDE = { lean: -1.05, head: 0.5, L: [1.45, -0.05, 0.12], R: [1.15, -0.75, 0.12], aL: [-0.3, 0.6, 0.3, 0], aR: [0.3, 0.3, 0.4, 0] };
const SLED_P = t => ({ lean: -0.3, head: 0.15, L: [1.5, -0.15, 0.2], R: [1.45, -0.35, 0.2], aL: [0.3, 1.25 + 0.15 * Math.sin(t * 9), 0.3, 0], aR: [0.3, 1.2 + 0.15 * Math.sin(t * 9 + 2), 0.3, 0] });
const SKID = { lean: -0.38, head: 0.1, L: [0.75, -0.15, 0.14], R: [-0.25, -0.35, 0.14], aL: [1.6, 0.9, 0.2, 0], aR: [2.2, 0.6, 0.3, 0] };
const EDGE_LOOK = t => ({ lean: 0.18, head: 0.65, L: [0.02, -0.05, 0.12], R: [-0.08, -0.1, 0.12], aL: [0.4, 0.75 + 0.05 * Math.sin(t * 7), 0.25, 0], aR: [0.4, 0.75 + 0.05 * Math.sin(t * 7 + 1), 0.25, 0] });
const BACKED = t => ({ lean: -0.2 + 0.02 * Math.sin(t * 30), head: -0.15, L: [-0.15, -0.1, 0.16], R: [0.2, -0.1, 0.16], aL: [0.6, 0.6, 0.4, 0], aR: [0.6, 0.6, 0.4, 0] });
const SPOT = { lean: -0.12, head: -0.55, L: [0.05, -0.1, 0.14], R: [-0.05, 0, 0.14], aL: [0.3, 0.4, 0.3, 0], aR: [2.4, 0.2, 0.1, 0] };
const CROUCHJ = { lean: 0.55, head: -0.35, py: -0.12, L: [0.95, -1.5, 0.14], R: [0.95, -1.5, 0.14], aL: [-0.6, 0.2, 0.3, 0], aR: [-0.6, 0.2, 0.3, 0] };
const TUCK = { lean: 0.5, head: 0.2, L: [2.0, -2.3, 0.15], R: [2.0, -2.3, 0.15], aL: [1.2, 0.2, 0.2, 0], aR: [1.2, 0.2, 0.2, 0] };
const DIVE = { lean: 0, head: 0, L: [0, 0, 0.04], R: [0, 0, 0.04], aL: [3.05, 0.08, 0, 0], aR: [3.05, 0.08, 0, 0] };
const SWIM = t => ({ lean: 0.2, head: -0.2, L: [0.4 * Math.sin(t * 8), -0.4, 0.12], R: [-0.4 * Math.sin(t * 8), -0.4, 0.12], aL: [1.6 + 0.9 * Math.sin(t * 6), 0.4, 0.4, 0], aR: [1.6 - 0.9 * Math.sin(t * 6), 0.4, 0.4, 0] });
const CLIMB = u => ({ lean: lerp(0.9, 0.05, u), head: lerp(-0.4, -0.1, u), L: [lerp(1.5, 0, u), lerp(-1.8, 0, u), 0.14], R: [lerp(0.3, 0, u), lerp(-0.6, 0, u), 0.14], aL: [lerp(1.4, 0.1, u), 0.3, 0.3, 0], aR: [lerp(1.4, 0.1, u), 0.3, 0.3, 0] });
const FIST = t => ({ lean: -0.08, head: -0.35, L: [0.12, -0.05, 0.16], R: [-0.08, 0, 0.16], aL: [0.15, 0.3, 0.5, 0], aR: [0.25, 2.75, 0.1, 0.25 + 0.05 * Math.sin(t * 3)] });

const SKATE_P = t => ({ lean: 0.12, head: -0.05, L: [0.6, -1.05, 0.34], R: [0.55, -1.0, 0.34], aL: [0.5, 1.35 + 0.1 * Math.sin(t * 7), 0.4, 0], aR: [0.45, 1.3 + 0.1 * Math.sin(t * 7 + 2), 0.4, 0] });
const LADDER = ph => { const s = Math.sin(ph); return { lean: 0.15, head: -0.45, L: [1.0 + 0.55 * s, -1.4 - 0.5 * s, 0.12], R: [1.0 - 0.55 * s, -1.4 + 0.5 * s, 0.12], aL: [2.65 + 0.25 * s, 0.15, 0.5 - 0.35 * s, 0], aR: [2.65 - 0.25 * s, 0.15, 0.5 + 0.35 * s, 0] }; };
const SURF = t => ({ lean: 0.22, head: -0.15, L: [0.65, -0.95, 0.3], R: [0.6, -0.9, 0.3], aL: [0.5, 1.45 + 0.08 * Math.sin(t * 6), 0.3, 0], aR: [0.5, 1.4 + 0.08 * Math.sin(t * 6 + 2), 0.3, 0] });
const LOOKUP = t => ({ lean: -0.25, head: -0.7, L: [0.1, -0.15, 0.15], R: [-0.05, -0.1, 0.15], aL: [0.6, 0.5, 2.0 + 0.05 * Math.sin(t * 40), 0], aR: [0.6, 0.5, 2.0 + 0.05 * Math.sin(t * 40 + 1), 0] });
const PHONE = ph => { const p = gaitPose(ph, false); p.head = 0.35; p.aR = [1.1, 0.25, 1.7, 0]; return p; };
const CRAWL = ph => { const s = Math.sin(ph); return { lean: 1.3, head: -0.9, py: -0.55, L: [1.5 + 0.3 * s, -2.0, 0.2], R: [1.5 - 0.3 * s, -2.0, 0.2], aL: [1.5 + 0.35 * s, 0.25, 0.3, 0], aR: [1.5 - 0.35 * s, 0.25, 0.3, 0] }; };
const BALANCE = t => ({ lean: 0.1, head: -0.3, L: [0.2 + 0.15 * Math.sin(t * 9), -0.25, 0.04], R: [-0.15 - 0.15 * Math.sin(t * 9), -0.2, 0.04], aL: [0.2, 1.5 + 0.2 * Math.sin(t * 3), 0.2, 0], aR: [0.2, 1.5 - 0.2 * Math.sin(t * 3), 0.2, 0] });
const STUCK = t => ({ lean: 0.1 + 0.05 * Math.sin(t * 13), head: 0.1, L: [0.3, -0.4, 0.3], R: [-0.2, -0.2, 0.3], aL: [1.4 + 0.3 * Math.sin(t * 17), 1.0, 0.5, 0], aR: [2.3 + 0.3 * Math.sin(t * 15 + 1), 0.6, 0.4, 0] });
const THROW = u => ({ lean: lerp(-0.2, 0.35, u), head: -0.1, L: [lerp(-0.2, 0.5, u), -0.3, 0.12], R: [lerp(0.4, -0.3, u), -0.2, 0.12], aL: [0.6, 0.5, 0.4, 0], aR: [lerp(2.9, 0.9, u), 0.3, lerp(1.6, 0.1, u), 0] });
const SITP = { lean: -0.1, head: -0.1, L: [1.5, -1.5, 0.15], R: [1.5, -1.6, 0.15], aL: [0.6, 0.4, 0.6, 0], aR: [0.6, 0.4, 0.6, 0] };
const COWER = t => ({ lean: 0.9, head: 0.4, py: -0.35, L: [1.9, -2.4, 0.3], R: [1.9, -2.4, 0.3], aL: [2.0, 0.3, 2.2 + 0.05 * Math.sin(t * 30), 0], aR: [2.0, 0.3, 2.2 + 0.05 * Math.sin(t * 30 + 1), 0] });
const PARA = t => ({ lean: 0.0, head: -0.2, L: [0.3 + 0.1 * Math.sin(t * 4), -0.4, 0.1], R: [0.1 - 0.1 * Math.sin(t * 4), -0.3, 0.1], aL: [2.9, 0.35, 0.15, 0], aR: [2.9, 0.35, 0.15, 0] });
// ---------- accessories ----------
window.EXTRA = (c, P, r, k, ol) => { octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol; octx.lineJoin = 'round'; const H0 = P.head; const fr = scr(c.neck, 0.3, 0.17, 0), bk = scr(c.neck, -0.3, 0.17, 0); const fdx = fr.x - H0.x, fdy = fr.y - H0.y, fl = Math.hypot(fdx, fdy) || 1, fx_ = fdx / fl, fy_ = fdy / fl;
  const g = c.grey || 0; const col = (a, b) => g > 0.5 ? b : a;
  if (c.acc === 'hero') { octx.fillStyle = RED; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.2, Math.PI * 1.08, Math.PI * 1.92); octx.lineTo(H0.x + r * 0.9, H0.y - r * 0.18); octx.arc(H0.x, H0.y, r * 0.93, Math.PI * 1.9, Math.PI * 1.1, true); octx.closePath(); octx.fill(); octx.stroke();
    const bx = H0.x - fx_ * r * 0.95, by = H0.y - fy_ * r * 0.95 - r * 0.35; const ph = T_ * 18; octx.beginPath(); octx.moveTo(bx, by); octx.quadraticCurveTo(bx - fx_ * r * 0.8, by + r * 0.25 * Math.sin(ph), bx - fx_ * r * 1.5, by + r * 0.2 + r * 0.3 * Math.sin(ph + 1)); octx.lineTo(bx - fx_ * r * 1.35, by + r * 0.5 + r * 0.3 * Math.sin(ph + 1)); octx.quadraticCurveTo(bx - fx_ * r * 0.7, by + r * 0.45, bx, by + r * 0.2); octx.closePath(); octx.fill(); octx.stroke(); }
  if (c.acc === 'hat') { octx.fillStyle = col('#d6bd84', '#8a8a86'); octx.beginPath(); octx.ellipse(H0.x, H0.y - r * 0.45, r * 1.45, r * 0.26, 0, 0, 7); octx.fill(); octx.stroke(); octx.beginPath(); octx.arc(H0.x, H0.y - r * 0.5, r * 0.82, Math.PI, 0); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = col('#6a4a2a', '#555'); octx.fillRect(H0.x - r * 0.8, H0.y - r * 0.68, r * 1.6, r * 0.16); }
  if (c.acc === 'glasses') { const cx = H0.x + fx_ * r * 0.55, cy = H0.y - r * 0.1; octx.fillStyle = 'rgba(180,220,255,.55)'; octx.lineWidth = Math.max(2, ol * 0.7); for (const s of [-1, 1]) { octx.beginPath(); octx.arc(cx + s * r * 0.3 * Math.abs(fy_ * 0 + 1) * (Math.abs(fx_) < 0.5 ? 1 : 0.55), cy, r * 0.24, 0, 7); octx.fill(); octx.stroke(); }
    octx.fillStyle = col('#3a5a8a', '#666'); octx.beginPath(); octx.roundRect(P.neck.x - fx_ * r * 1.1 - r * 0.45, P.neck.y + r * 0.3, r * 0.9, r * 1.3, r * 0.2); octx.globalAlpha = 0; octx.fill(); octx.globalAlpha = 1; }
  if (c.acc === 'cap') { octx.fillStyle = col('#3a7a3a', '#777'); octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, Math.PI * 1.05, Math.PI * 1.95); octx.closePath(); octx.fill(); octx.stroke(); octx.beginPath(); octx.ellipse(H0.x + fx_ * r * 0.9, H0.y - r * 0.2, r * 0.6, r * 0.13, Math.atan2(fy_, fx_) * 0.3, 0, 7); octx.fill(); octx.stroke(); }
  if (c.acc === 'hair') { octx.fillStyle = col('#3a2416', '#555'); octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, Math.PI * 1.0, Math.PI * 2.0); octx.closePath(); octx.fill(); octx.stroke(); const bx = H0.x - fx_ * r * 0.9, by = H0.y - r * 0.2; octx.beginPath(); octx.ellipse(bx - fx_ * r * 0.45, by + r * 0.35, r * 0.25, r * 0.55, -fx_ * 0.6, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = col('#e8c23a', '#999'); octx.fillRect(H0.x - r * 0.95, H0.y - r * 0.42, r * 1.9, r * 0.15); }
  octx.restore(); };


// ---------- generic 2D fx ----------
let fx = [];
const tagFx = (c, t, a, b, x, y, z) => { if (t > a && t < b) fx.push(['tag', c.tagTxt, x, y, z, win(t, a, b, 0.15)]); };
const FXK = {};
FXK.tag = (f, t) => { const [, s, x, y, z, a] = f; const q = scrW(x, y, z); if (q.z > 1) return; octx.save(); octx.globalAlpha = a; text(s, q.x, q.y - 46, 34, 900, '#fff', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.strokeStyle = 'rgba(255,255,255,.85)'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y - 24); octx.lineTo(q.x, q.y); octx.stroke(); octx.restore(); };
FXK.dust = (f, t) => { const [, x, y, z, t0, s = 1, col = '150,140,140'] = f; const tt = t - t0; if (tt < 0 || tt > 1.6) return; octx.save(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; const r = (0.5 + tt * 2.2) * s; const q = scrW(x + Math.cos(a) * r, y + 0.2 + tt * 0.7 * s, z + Math.sin(a) * r); if (q.z > 1) continue; const k = kAt(q); const rr = (0.4 + tt * 1.0) * k * s; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr); gr.addColorStop(0, `rgba(${col},${0.32 * (1 - tt / 1.6)})`); gr.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = gr; octx.fillRect(q.x - rr, q.y - rr, 2 * rr, 2 * rr); } octx.restore(); };
FXK.burst = (f, t) => { const [, x, y, z, t0, n = 40, col = '#ffd070', s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 0.9) return; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, e = rnd(i + 1) * 3.14, v = (3 + rnd(i + 2) * 6) * s; const px = x + Math.cos(a) * Math.sin(e) * v * tt, py = y + Math.cos(e) * v * tt * 0.8 + 2 * tt - 7 * tt * tt, pz = z + Math.sin(a) * Math.sin(e) * v * tt; const q = scrW(px, py, pz); if (q.z > 1) continue; const q2 = scrW(px - Math.cos(a) * Math.sin(e) * v * 0.03, py - 0.03 * v, pz); octx.globalAlpha = 1 - tt / 0.9; octx.strokeStyle = col; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y); octx.lineTo(q2.x, q2.y); octx.stroke(); } octx.restore(); };
FXK.debris = (f, t) => { const [, x, y, z, t0, n = 24, s = 1, cols = ['#5a5e64', '#8a8e94', '#3a3c40', '#7a6a50']] = f; const tt = t - t0; if (tt < 0 || tt > 1.8) return; octx.save(); for (let i = 0; i < n; i++) { const a = rnd(i + 9) * 6.28, v = (1.5 + rnd(i + 10) * 3) * s, vy = (2 + rnd(i + 11) * 4) * s; const yy = y + vy * tt - 9 * tt * tt; const q = scrW(x + Math.cos(a) * v * tt, yy, z + Math.sin(a) * v * tt); if (q.z > 1) continue; const k = kAt(q); const r = (0.04 + 0.08 * rnd(i + 12)) * k * s; octx.save(); octx.translate(q.x, q.y); octx.rotate(tt * 8 + i); octx.globalAlpha = 1 - tt / 1.8; octx.fillStyle = cols[i % cols.length]; octx.fillRect(-r, -r * 0.6, 2 * r, 1.2 * r); octx.restore(); } octx.restore(); };
FXK.splash = (f, t) => { const [, x, y, z, t0, s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 1.6) return; octx.save(); for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.28, v = (1 + rnd(i + 1) * 3) * s, vy = (3 + rnd(i + 2) * 5) * s; const yy = y + vy * tt - 9 * tt * tt; if (yy < y - 0.1) continue; const q = scrW(x + Math.cos(a) * v * tt * 0.6, yy, z + Math.sin(a) * v * tt * 0.6); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = 0.9 * (1 - tt / 1.6); octx.fillStyle = '#eef8ff'; octx.beginPath(); octx.arc(q.x, q.y, Math.max(2, (0.03 + 0.03 * rnd(i + 4)) * k), 0, 7); octx.fill(); }
  octx.strokeStyle = 'rgba(240,250,255,.8)'; octx.lineWidth = 3; for (let j = 0; j < 3; j++) { const p = tt * 0.9 - j * 0.15; if (p < 0 || p > 1) continue; const q = scrW(x, y + 0.02, z); const k = kAt(q); octx.globalAlpha = 1 - p; octx.beginPath(); octx.ellipse(q.x, q.y, (0.3 + 2.2 * p) * s * k, (0.1 + 0.6 * p) * s * k, 0, 0, 7); octx.stroke(); } octx.restore(); };
FXK.motes = (f, t) => { const [, c1 = '#ffd8b0', c2 = '#b8f0ff', n = 36, vy = 30] = f; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = (rnd(i) * W + Math.sin(t * 0.5 + i) * 40 + t * 14) % W, y = ((rnd(i + 1) * H + t * vy * (0.5 + rnd(i + 3))) % H + H) % H; octx.globalAlpha = 0.18 + 0.2 * Math.sin(t * 2 + i); octx.fillStyle = i % 4 ? c1 : c2; octx.beginPath(); octx.arc(x, y, 1.5 + 2 * rnd(i + 2), 0, 7); octx.fill(); } octx.restore(); };
FXK.speed = (f, t) => { const a = f[1]; if (a <= 0) return; octx.save(); octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = rnd(i) * H, x = ((rnd(i + 1) * W - t * 2400 * (0.6 + rnd(i + 2))) % W + W) % W; octx.globalAlpha = a * (0.3 + 0.5 * rnd(i + 3)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 160 + 120 * rnd(i + 4), y); octx.stroke(); } octx.restore(); };
FXK.glow = (f, t) => { const [, x, y, z, r, col, a = 1] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); const rr = r * k; octx.save(); octx.globalCompositeOperation = 'lighter'; octx.globalAlpha = a; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = gr; octx.fillRect(q.x - rr, q.y - rr, 2 * rr, 2 * rr); octx.restore(); };
FXK.shadow = (f, t) => { const [, x, y, z, a, s] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalAlpha = a; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, s * k); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = gr; octx.beginPath(); octx.ellipse(q.x, q.y, s * k, s * k * 0.45, 0, 0, 7); octx.fill(); octx.restore(); };
FXK.flame = (f, t) => { const [, x, y, z, s = 1, a = 1] = f; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const p = (t * 1.6 + rnd(i)) % 1; const q = scrW(x + (rnd(i + 1) - 0.5) * 0.5 * s + Math.sin(t * 9 + i) * 0.05 * s, y + p * 0.9 * s, z + (rnd(i + 2) - 0.5) * 0.3 * s); if (q.z > 1) continue; const k = kAt(q); const r = (0.22 * (1 - p) + 0.05) * k * s; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); gr.addColorStop(0, `rgba(255,230,150,${0.8 * a * (1 - p)})`); gr.addColorStop(0.5, `rgba(255,120,30,${0.5 * a * (1 - p)})`); gr.addColorStop(1, 'rgba(255,60,0,0)'); octx.fillStyle = gr; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); } octx.restore(); };
FXK.birds = (f, t) => { const t0 = f[1]; const tt = t - t0; if (tt < 0 || tt > 2.5) return; octx.save(); octx.strokeStyle = f[2] || '#1a1a14'; octx.lineWidth = 4; for (let i = 0; i < 12; i++) { const x = W * (0.1 + 0.8 * rnd(i)) + (rnd(i + 2) - 0.3) * tt * 400, y = H * (0.45 + 0.1 * rnd(i + 1)) - tt * (300 + 250 * rnd(i + 3)); const fl = Math.sin(tt * 20 + i) * 12; const s = 14 + 8 * rnd(i + 4); octx.beginPath(); octx.moveTo(x - s, y - fl); octx.quadraticCurveTo(x - s * 0.4, y - 6, x, y); octx.quadraticCurveTo(x + s * 0.4, y - 6, x + s, y - fl); octx.stroke(); } octx.restore(); };
function drawFx(t) { for (const f of fx) { const k = FXK[f[0]]; if (k) k(f, t); } }

// ---------- UI ----------
function pill(label, y, col, alpha = 1, scale = 1, fs = 52) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '4px'; const w = octx.measureText(label).width + 80;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
// danger meter: d = distance in metres, range = distance at which the bar is empty, icon(col) draws at origin
function meter(t, y, a, d, range, label, icon) { if (a <= 0) return; const s = clamp(1 - d / range); const col = s < 0.45 ? '#ffc83a' : '#ff2a3d'; const blink = s > 0.8 ? 0.55 + 0.45 * Math.sin(t * 22) : 1; const w = 420, x0 = W / 2 - w / 2 + 20;
  octx.save(); octx.globalAlpha = a; octx.fillStyle = 'rgba(0,0,0,.65)'; octx.strokeStyle = 'rgba(255,255,255,.5)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x0, y - 14, w, 28, 14); octx.fill(); octx.stroke();
  octx.globalAlpha = a * blink; octx.fillStyle = col; octx.shadowColor = col; octx.shadowBlur = 16; octx.beginPath(); octx.roundRect(x0 + 3, y - 11, Math.max(22, (w - 6) * s), 22, 11); octx.fill(); octx.restore();
  octx.save(); octx.globalAlpha = a; octx.translate(x0 - 44, y); octx.fillStyle = col; octx.strokeStyle = col; icon(col); octx.restore();
  text(`${label} ${Math.round(d)} M`, x0 + w + 22, y + 1, 24, 900, col, 3, a, 'left', 'rgba(0,0,0,.9)'); }
function cap(s, a, y, col = '#fff', size = 48) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : 'rgba(0,0,0,.95)'); }
// standard frame pieces
function frameBegin(t) { T_ = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); }
function render3D(cam, shk, bl = 0.45) { const kk = Math.floor(T_ * 60); ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  HH = H; OFFY = 0; if (window.BG2D) return; bloom.strength = bl; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); }
function drawChars(t) { const vis = ALL.filter(c => c.root.visible && c.alpha > 0.01); drawSticks(vis.filter(c => c.clipY == null), null, t);
  for (const c of vis.filter(c => c.clipY != null)) { c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(V3); const e = scrW(V3.x, c.clipY, V3.z); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks([c], null, t); octx.restore(); } }
function vignette(k = 0.55) { const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${k})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
function lowPoint(t, a, b) { if (t > a && t < b) { const bu = prog(t, b - 2.3, b); overlay('#000', 0.12 * prog(t, a, a + 1.5)); const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.45 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); } }
function topShade() { const tg = octx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 620); }
function frameEnd(t, flashes) { overlay('#fff', flashes); overlay('#000', Math.max(prog(t, 39.2, 40), t < 0.08 ? 1 - t / 0.08 : 0));
  octx.save(); octx.globalAlpha = window.GRAINK || 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore(); }
function survivorsPill(t, hy, n, drops, finalLabel, tFinal, D2) { const lastDrop = drops.filter(x => x <= t).pop() || -9;
  if (t < D2) pill(`SURVIVORS: ${n}`, hy, n <= 1 ? RED : null, prog(t, 0.05, 0.3), 1 + 0.18 * pulse(t, lastDrop, 0.3) + 0.12 * pulse(t, 5, 0.3), 46);
  else pill(finalLabel, hy, RED, prog(t, tFinal, tFinal + 0.3), lerp(1.35, 1, easeOut(prog(t, tFinal, tFinal + 0.35))), 50); }
// ---------- creature gait from a body path: legs [{ox, oz, ph}] in body space (x fwd, z right) ----------
function makeGait(bodyFn, legs, S, sw = 0.4) {
  const D = new Float32Array(TN), SP = new Float32Array(TN); let d = 0, p = bodyFn(0);
  for (let i = 0; i < TN; i++) { const q = bodyFn(i * TD); const dd = Math.hypot(q.x - p.x, q.z - p.z); d += dd; D[i] = d; SP[i] = dd / TD; p = q; }
  const tAtD = dd => { if (dd <= 0) return 0; let lo = 0, hi = TN - 1; if (dd >= D[hi]) return hi * TD; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D[m] < dd) lo = m; else hi = m; } return hi * TD; };
  const anchor = (dd, L) => { const b = bodyFn(tAtD(dd)); const c = Math.cos(b.ry), s = Math.sin(b.ry); return [b.x + L.ox * c + L.oz * s, b.z - L.ox * s + L.oz * c]; };
  return { D, SP, foot(t, i) { const L = legs[i]; const dd = tb(D, t); const c = dd / S + L.ph; const k = Math.floor(c), f = c - k; const st = 1 - sw;
    const plant = kk => anchor((kk + st / 2 - L.ph) * S, L);
    if (f < st) { const p = plant(k); return { x: p[0], z: p[1], lift: 0, u: 0 }; }
    const u = (f - st) / sw, a = plant(k), b = plant(k + 1), e = ease(u); const spd = clamp(tb(SP, t) / 1.5);
    return { x: lerp(a[0], b[0], e), z: lerp(a[1], b[1], e), lift: Math.sin(Math.PI * u) * spd, u }; } };
}
const beamFx = (x0, y0, z0, x1, y1, z1, a, col = '255,240,200', w = 1.2) => fx.push(['beam', x0, y0, z0, x1, y1, z1, a, col, w]);
FXK.beam = (f, t) => { const [, x0, y0, z0, x1, y1, z1, a, col, wd] = f; const q0 = scrW(x0, y0, z0), q1 = scrW(x1, y1, z1); if (q0.z > 1 || q1.z > 1 || a <= 0) return; const k1 = kAt(q1); const dx = q1.x - q0.x, dy = q1.y - q0.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w1 = wd * k1;
  octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createLinearGradient(q0.x, q0.y, q1.x, q1.y); gr.addColorStop(0, `rgba(${col},${0.32 * a})`); gr.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = gr; octx.beginPath(); octx.moveTo(q0.x + nx * 4, q0.y + ny * 4); octx.lineTo(q1.x + nx * w1, q1.y + ny * w1); octx.lineTo(q1.x - nx * w1, q1.y - ny * w1); octx.lineTo(q0.x - nx * 4, q0.y - ny * 4); octx.closePath(); octx.fill(); octx.restore(); };
// ================= MYTH CROWD: 15 run from a mythical beast, 14 fall, 1 survives (40 s) =================
// scene.js must define: MONSTER (string), CAST (15 entries, last = winner), WORLD(t) -> cam, optional HOOKS
const D1 = 5, D2 = 33;
const ELIM = [5.0, 6.8, 8.6, 10.4, 12.2, 14.0, 15.8, 17.6, 19.4, 21.2, 23.0, 24.8, 26.6, 30.0];
const VC = 5.0;
const CX = t => VC * t;                       // crowd centre x (runners run toward +x, toward the camera)
const gY = x => 0;
const blob = (par, sx, sy, sz, x, y, z, mat, d = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, d), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
const HOMES = [[-2.5, -1.5], [1.5, 1.7], [-0.9, 2.1], [0.7, -1.9], [-3.1, 0.8], [2.2, -0.7], [-1.9, -0.3], [1.0, 0.8], [-2.4, 1.8], [1.7, -2.1], [-0.6, -1.2], [2.6, 0.3], [-3.0, -2.0], [0.1, 1.5], [0.9, -0.9]];
let fx2 = [];   // fx drawn above the stickmen
const say = (c, s, a = 1, col = '#fff') => { if (a > 0.01) fx2.push(['say', c, s, a, col]); };
FXK.say = (f, t) => { const [, c, s, a, col] = f; if (!c.root.visible) return; const q = scr(c.neck, 0, 0.17, 0); if (q.z > 1) return; const k = kAt(q); const x = q.x + 0.25 * k, y = q.y - 0.42 * k;
  octx.save(); octx.globalAlpha = a; octx.font = `900 ${Math.round(clamp(0.13 * k, 24, 40))}px ${FONT}`; const w = octx.measureText(s).width + 26, h = clamp(0.13 * k, 24, 40) * 1.5;
  octx.fillStyle = col === '#fff' ? 'rgba(255,255,255,.95)' : col; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.beginPath(); octx.roundRect(x - 10, y - h / 2, w, h, h / 2); octx.moveTo(x + 6, y + h / 2 - 2); octx.lineTo(x - 8, y + h / 2 + 14); octx.lineTo(x + 22, y + h / 2 - 2); octx.fill(); octx.stroke();
  octx.fillStyle = '#0a0a0c'; octx.textBaseline = 'middle'; octx.fillText(s, x + 3, y + 1); octx.restore(); };
FXK.notes = (f, t) => { const [, x, y, z, a = 1, col = '#ff9ad8', n = 6] = f; octx.save(); for (let i = 0; i < n; i++) { const p = (t * 0.6 + rnd(i + 3)) % 1; const q = scrW(x + Math.sin(t * 2 + i) * 0.4 + (rnd(i) - 0.5) * 1.2, y + p * 2.2, z + (rnd(i + 1) - 0.5)); if (q.z > 1) continue; const k = kAt(q);
  octx.globalAlpha = a * Math.sin(p * Math.PI); octx.fillStyle = col; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.shadowColor = col; octx.shadowBlur = 14; const s = clamp(0.16 * k, 10, 60);
  octx.beginPath(); octx.ellipse(q.x, q.y, s * 0.36, s * 0.27, -0.4, 0, 7); octx.fill(); octx.stroke(); octx.fillRect(q.x + s * 0.26, q.y - s * 1.1, s * 0.1, s * 1.1); if (i % 2) octx.fillRect(q.x + s * 0.26, q.y - s * 1.1, s * 0.5, s * 0.12); } octx.restore(); };
FXK.zzz = (f, t) => { const [, x, y, z, a = 1] = f; for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; const q = scrW(x + p * 0.6, y + p * 1.2, z); if (q.z > 1) continue; const k = kAt(q); text('Z', q.x, q.y, clamp((0.15 + 0.2 * p) * k, 14, 90), 900, '#cfe0ff', 0, a * Math.sin(p * Math.PI), 'center', 'rgba(0,0,0,.9)'); } };
FXK.coins = (f, t) => { const [, x, y, z, t0, n = 16] = f; const d = t - t0; if (d < 0 || d > 1.6) return; octx.save(); for (let i = 0; i < n; i++) { const vx = (rnd(i) - 0.5) * 3, vy = 2 + rnd(i + 1) * 3, vz = (rnd(i + 2) - 0.5) * 2; const yy = y + vy * d - 4.9 * d * d; if (yy < 0) continue;
  const q = scrW(x + vx * d, yy, z + vz * d); if (q.z > 1) continue; const k = kAt(q); const r = clamp(0.05 * k, 3, 20); octx.fillStyle = '#ffcf3a'; octx.strokeStyle = '#7a5208'; octx.lineWidth = 2; octx.shadowColor = '#ffcf3a'; octx.shadowBlur = 10; octx.beginPath(); octx.ellipse(q.x, q.y, r * Math.abs(Math.cos(t * 9 + i)) + 1, r, 0, 0, 7); octx.fill(); octx.stroke(); } octx.restore(); };
FXK.poof = (f, t) => { const [, x, y, z, t0, col = '200,200,200', s = 1] = f; const d = t - t0; if (d < 0 || d > 1.2) return; octx.save(); for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28; const r = (0.2 + d * 1.6 * (0.5 + rnd(i + 1))) * s; const q = scrW(x + Math.cos(a) * r, y + Math.abs(Math.sin(a)) * r * 0.8, z + Math.sin(a) * r * 0.4); if (q.z > 1) continue; const k = kAt(q);
  octx.globalAlpha = 0.6 * (1 - d / 1.2); octx.fillStyle = `rgb(${col})`; octx.beginPath(); octx.arc(q.x, q.y, (0.15 + 0.25 * d) * k * s, 0, 7); octx.fill(); } octx.restore(); };
function drawFx2(t) { for (const f of fx2) { const k = FXK[f[0]]; if (k) k(f, t); } }

// ---------- held props (c.prop) ----------
const PROPS = {};
const handDir = (P, s = 'R') => { const h = P['h' + s], e = P['e' + s]; const dx = h.x - e.x, dy = h.y - e.y, L = Math.hypot(dx, dy) || 1; return [h, dx / L, dy / L]; };
const olStroke = (ol, w) => { octx.strokeStyle = DARK; octx.lineWidth = w; };
PROPS.bag = (c, P, r, k, ol) => { const h = P.hR; const s = r * (c.bagK || 1.4); octx.fillStyle = c.grey > 0.5 ? '#8a8578' : '#c99a3a'; olStroke(ol, ol); octx.beginPath(); octx.moveTo(h.x - s * 0.25, h.y); octx.quadraticCurveTo(h.x - s * 1.1, h.y + s * 1.4, h.x, h.y + s * 1.6); octx.quadraticCurveTo(h.x + s * 1.1, h.y + s * 1.4, h.x + s * 0.25, h.y); octx.closePath(); octx.fill(); octx.stroke();
  octx.fillStyle = '#ffd84a'; octx.font = `900 ${Math.round(s * 0.8)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; if (c.grey < 0.5) octx.fillText('$', h.x, h.y + s * 0.95); };
PROPS.shield = (c, P, r, k, ol) => { const h = P.hL; const s = r * 1.25; const g = octx.createRadialGradient(h.x - s * 0.3, h.y - s * 0.3, 0, h.x, h.y, s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#cfe6ff'); g.addColorStop(1, '#7a9ac0'); octx.fillStyle = g; octx.shadowColor = '#cfe6ff'; octx.shadowBlur = s * 0.6; olStroke(ol, ol * 1.4);
  octx.beginPath(); octx.arc(h.x, h.y, s, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.stroke(); octx.strokeStyle = '#c9a24a'; octx.lineWidth = ol * 0.8; octx.beginPath(); octx.arc(h.x, h.y, s * 0.86, 0, 7); octx.stroke(); };
PROPS.torch = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); const L = r * 2.2; const tx = h.x + dx * L * 0.4 - dy * 0, ty = h.y - L; olStroke(ol, r * 0.34 + ol); octx.beginPath(); octx.moveTo(h.x, h.y + r * 0.6); octx.lineTo(tx, ty); octx.stroke(); octx.strokeStyle = '#7a4a24'; octx.lineWidth = r * 0.3; octx.stroke();
  if (c.grey < 0.5) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const p = (T_ * 2 + i / 5) % 1; const g = octx.createRadialGradient(tx, ty - p * r * 1.4, 0, tx, ty - p * r * 1.4, r * (0.9 - 0.6 * p)); g.addColorStop(0, `rgba(255,230,150,${0.9 * (1 - p)})`); g.addColorStop(0.6, `rgba(255,120,30,${0.6 * (1 - p)})`); g.addColorStop(1, 'rgba(255,60,0,0)'); octx.fillStyle = g; octx.fillRect(tx - r * 2, ty - r * 3, r * 4, r * 4); } octx.restore(); } };
PROPS.sword = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); const L = r * 4.2; olStroke(ol, r * 0.3 + ol); octx.beginPath(); octx.moveTo(h.x - dx * r * 0.3, h.y - dy * r * 0.3); octx.lineTo(h.x + dx * L, h.y + dy * L); octx.stroke(); octx.strokeStyle = c.grey > 0.5 ? '#8a8e94' : '#e8eef6'; octx.lineWidth = r * 0.3; octx.stroke();
  octx.strokeStyle = DARK; octx.lineWidth = r * 0.22; octx.beginPath(); octx.moveTo(h.x + dy * r * 0.5, h.y - dx * r * 0.5); octx.lineTo(h.x - dy * r * 0.5, h.y + dx * r * 0.5); octx.stroke(); };
PROPS.stick = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); const L = r * 3.6; olStroke(ol, r * 0.36 + ol); octx.beginPath(); octx.moveTo(h.x - dx * r * 0.4, h.y - dy * r * 0.4); octx.lineTo(h.x + dx * L, h.y + dy * L); octx.stroke(); octx.strokeStyle = c.grey > 0.5 ? '#7a7d84' : '#8a5a30'; octx.lineWidth = r * 0.34; octx.stroke(); };
PROPS.lyre = (c, P, r, k, ol) => { const h = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const s = r * 1.3; octx.fillStyle = '#e8b84a'; olStroke(ol, ol); octx.beginPath(); octx.moveTo(h.x - s * 0.7, h.y - s); octx.quadraticCurveTo(h.x - s * 0.9, h.y + s * 0.6, h.x, h.y + s * 0.7); octx.quadraticCurveTo(h.x + s * 0.9, h.y + s * 0.6, h.x + s * 0.7, h.y - s);
  octx.lineTo(h.x + s * 0.5, h.y - s); octx.quadraticCurveTo(h.x + s * 0.5, h.y + s * 0.4, h.x, h.y + s * 0.45); octx.quadraticCurveTo(h.x - s * 0.5, h.y + s * 0.4, h.x - s * 0.5, h.y - s); octx.closePath(); octx.fill(); octx.stroke(); octx.strokeStyle = '#fff6d8'; octx.lineWidth = 1.5; for (const u of [-0.25, 0, 0.25]) { octx.beginPath(); octx.moveTo(h.x + u * s, h.y - s * 0.9); octx.lineTo(h.x + u * s, h.y + s * 0.4); octx.stroke(); } };
PROPS.yarn = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.55; octx.fillStyle = RED; olStroke(ol, ol); octx.beginPath(); octx.arc(h.x, h.y, s, 0, 7); octx.fill(); octx.stroke(); octx.strokeStyle = '#ff8a94'; octx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { octx.beginPath(); octx.arc(h.x, h.y, s * (0.4 + 0.2 * i), i, i + 2.4); octx.stroke(); } };
PROPS.clock = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.7; octx.fillStyle = RED; olStroke(ol, ol); for (const sx of [-1, 1]) { octx.beginPath(); octx.arc(h.x + sx * s * 0.6, h.y - s * 0.85, s * 0.32, 0, 7); octx.fill(); octx.stroke(); }
  octx.beginPath(); octx.arc(h.x, h.y, s, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(h.x, h.y, s * 0.72, 0, 7); octx.fill(); octx.strokeStyle = DARK; octx.lineWidth = 2.5; octx.beginPath(); octx.moveTo(h.x, h.y); octx.lineTo(h.x, h.y - s * 0.55); octx.moveTo(h.x, h.y); octx.lineTo(h.x + s * 0.4, h.y); octx.stroke(); };
PROPS.crown = (c, P, r, k, ol) => { const H0 = P.head; octx.fillStyle = c.grey > 0.5 ? '#8a8578' : '#ffcf3a'; olStroke(ol, ol); octx.beginPath(); const y = H0.y - r * 0.75, w = r * 0.85; octx.moveTo(H0.x - w, y); octx.lineTo(H0.x - w, y - r * 0.7); octx.lineTo(H0.x - w * 0.5, y - r * 0.35); octx.lineTo(H0.x, y - r * 0.8); octx.lineTo(H0.x + w * 0.5, y - r * 0.35); octx.lineTo(H0.x + w, y - r * 0.7); octx.lineTo(H0.x + w, y); octx.closePath(); octx.fill(); octx.stroke(); };
PROPS.mic = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); olStroke(ol, r * 0.22 + ol); octx.beginPath(); octx.moveTo(h.x, h.y); octx.lineTo(h.x + dx * r * 0.9, h.y + dy * r * 0.9); octx.stroke(); octx.fillStyle = '#9aa0a8'; octx.beginPath(); octx.arc(h.x + dx * r * 1.1, h.y + dy * r * 1.1, r * 0.32, 0, 7); octx.fill(); octx.stroke(); };
PROPS.camera = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.7; octx.fillStyle = '#222'; olStroke(ol, ol); octx.beginPath(); octx.roundRect(h.x - s, h.y - s * 0.65, s * 2, s * 1.3, s * 0.2); octx.fill(); octx.stroke(); octx.fillStyle = '#5ab0ff'; octx.beginPath(); octx.arc(h.x, h.y, s * 0.42, 0, 7); octx.fill(); octx.stroke();
  if (c.flash) { octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * 5); g.addColorStop(0, `rgba(255,255,255,${c.flash})`); g.addColorStop(1, 'rgba(255,255,255,0)'); octx.fillStyle = g; octx.fillRect(h.x - r * 5, h.y - r * 5, r * 10, r * 10); octx.restore(); } };
PROPS.cup = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.55; octx.fillStyle = '#f4f0e8'; olStroke(ol, ol); octx.beginPath(); octx.moveTo(h.x - s, h.y - s); octx.lineTo(h.x + s, h.y - s); octx.lineTo(h.x + s * 0.75, h.y + s); octx.lineTo(h.x - s * 0.75, h.y + s); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = '#b8402a'; octx.fillRect(h.x - s * 0.9, h.y - s * 0.3, s * 1.8, s * 0.4); };
PROPS.earmuffs = (c, P, r, k, ol) => { const H0 = P.head; octx.strokeStyle = DARK; octx.lineWidth = r * 0.3; octx.beginPath(); octx.arc(H0.x, H0.y, r * 1.02, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); octx.strokeStyle = RED; octx.lineWidth = r * 0.18; octx.stroke();
  const bk = scr(c.neck, -0.06, 0.17, 0); octx.fillStyle = RED; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.ellipse(lerp(H0.x, bk.x, 0.5), lerp(H0.y, bk.y, 0.5) + r * 0.05, r * 0.3, r * 0.4, 0, 0, 7); octx.fill(); octx.stroke(); };
PROPS.sunglasses = (c, P, r, k, ol) => { const H0 = P.head; octx.fillStyle = '#0a0a0c'; octx.beginPath(); octx.roundRect(H0.x - r * 0.55, H0.y - r * 0.28, r * 1.1, r * 0.34, r * 0.12); octx.fill(); };
PROPS.book = (c, P, r, k, ol) => { const h = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const s = r * 0.8; octx.fillStyle = '#7a3a24'; olStroke(ol, ol); octx.beginPath(); octx.rect(h.x - s, h.y - s * 0.7, s * 2, s * 1.4); octx.fill(); octx.stroke(); octx.fillStyle = '#f4ecd8'; octx.fillRect(h.x - s * 0.9, h.y - s * 0.6, s * 0.85, s * 1.2); octx.fillRect(h.x + s * 0.05, h.y - s * 0.6, s * 0.85, s * 1.2); };
PROPS.map = (c, P, r, k, ol) => { const h = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const s = r * 1.1; octx.fillStyle = '#e8d8a8'; olStroke(ol, ol); octx.beginPath(); octx.rect(h.x - s, h.y - s * 0.7, s * 2, s * 1.4); octx.fill(); octx.stroke(); octx.strokeStyle = RED; octx.lineWidth = 2.5; octx.setLineDash([5, 4]); octx.beginPath(); octx.moveTo(h.x - s * 0.7, h.y + s * 0.4); octx.quadraticCurveTo(h.x, h.y - s * 0.6, h.x + s * 0.6, h.y); octx.stroke(); octx.setLineDash([]); };
const KEXTRA = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { KEXTRA(c, P, r, k, ol);
  if (c.stone > 0) { octx.save(); octx.globalAlpha = c.stone; octx.strokeStyle = 'rgba(40,36,30,.75)'; octx.lineWidth = Math.max(1.5, 0.012 * k); for (let i = 0; i < 5; i++) { const a = rnd(i + c.seed) * 6.28, x0 = lerp(P.neck.x, P.pel.x, 0.2 + 0.15 * i), y0 = lerp(P.neck.y, P.pel.y, 0.2 + 0.15 * i);
    octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x0 + Math.cos(a) * r * 0.6, y0 + Math.sin(a) * r * 0.6); octx.lineTo(x0 + Math.cos(a + 0.8) * r * 1.0, y0 + Math.sin(a + 0.8) * r * 1.0); octx.stroke(); }
    octx.beginPath(); octx.moveTo(P.head.x - r * 0.4, P.head.y - r * 0.7); octx.lineTo(P.head.x - r * 0.1, P.head.y - r * 0.1); octx.lineTo(P.head.x + r * 0.3, P.head.y + r * 0.2); octx.stroke(); octx.restore(); }
  if (c.prop && PROPS[c.prop]) { octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; if (c.grey > 0.5 && c.prop !== 'bag') octx.globalAlpha *= 0.85; PROPS[c.prop](c, P, r, k, ol); octx.restore(); }
  if (c.prop2 && PROPS[c.prop2]) { octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; PROPS[c.prop2](c, P, r, k, ol); octx.restore(); } };

// ---------- crowd ----------
const WALK = ph => { const p = gaitPose(ph, false); return p; };
const LOOKB = t => ({ lean: 0.0, head: 0.1, L: [0.2, -0.1, 0.12], R: [-0.1, 0, 0.12], aL: [0.3, 0.3, 0.4, 0], aR: [0.3, 0.3, 0.4, 0] });
const SELFIE = t => ({ lean: -0.05, head: -0.2, L: [0.05, -0.05, 0.12], R: [-0.05, 0, 0.12], aL: [0.4, 0.4, 0.5, 0], aR: [1.9, 0.5, 0.25, 0] });
const ARMSUP = t => ({ lean: -0.15, head: -0.45, L: [0.15, -0.1, 0.12], R: [-0.1, 0, 0.12], aL: [0.2, 2.7 + 0.15 * Math.sin(t * 9), 0.2, 0], aR: [0.2, 2.7 + 0.15 * Math.sin(t * 9 + 1), 0.2, 0] });
const POINTP = t => ({ lean: -0.05, head: -0.1, L: [0.1, -0.05, 0.14], R: [-0.08, 0, 0.14], aL: [0.2, 0.25, 0.4, 0], aR: [1.55, 0.15, 0.05, 0] });
const BEATCHEST = t => ({ lean: -0.12, head: -0.3, L: [0.2, -0.1, 0.22], R: [-0.15, 0, 0.22], aL: [0.9 + 0.3 * Math.sin(t * 16), 0.4, 2.2, 0], aR: [0.9 - 0.3 * Math.sin(t * 16), 0.4, 2.2, 0] });
const PANICP = t => ({ lean: 0.05 + 0.05 * Math.sin(t * 20), head: -0.3 + 0.2 * Math.sin(t * 13), L: [0.4 * Math.sin(t * 14), -0.3, 0.15], R: [-0.4 * Math.sin(t * 14), -0.3, 0.15], aL: [2.4 + 0.5 * Math.sin(t * 17), 0.8, 0.4, 0], aR: [2.4 + 0.5 * Math.sin(t * 15 + 1), 0.8, 0.4, 0] });
const KNEEL = { lean: 0.35, head: 0.3, py: -0.2, L: [1.5, -2.6, 0.12], R: [-0.1, -1.6, 0.12], aL: [0.5, 0.3, 0.3, 0], aR: [0.5, 0.3, 0.3, 0] };
const SITG = t => ({ lean: -0.15, head: 0.15, py: -0.3, L: [1.4, -0.3, 0.2], R: [1.5, -0.5, 0.2], aL: [0.6, 0.6, 0.3, 0], aR: [0.6, 0.6, 0.3, 0] });
const SLEEPP = t => ({ lean: -1.45, head: 0.05, L: [0.1, -0.2, 0.1], R: [0.3, -0.4, 0.1], aL: [2.9, 0.3, 0.5, 0], aR: [2.6, 0.3, 0.6, 0] });
const FLEXD = t => ({ ...FLEX, lean: -0.02 + 0.02 * Math.sin(t * 5) });
const TIRED = t => ({ lean: 0.75, head: -0.35, py: -0.06, L: [0.45, -0.5, 0.18], R: [0.45, -0.5, 0.18], aL: [0.6, 0.15, 0.2, 0], aR: [0.6, 0.15, 0.2, 0], ...{ lean: 0.75 + 0.05 * Math.sin(t * 14) } });
const DANCE = t => ({ lean: 0.1 * Math.sin(t * 8), head: 0.2 * Math.sin(t * 8), L: [0.4 * Math.max(0, Math.sin(t * 8)), -0.6 * Math.max(0, Math.sin(t * 8)), 0.2], R: [0.4 * Math.max(0, -Math.sin(t * 8)), -0.6 * Math.max(0, -Math.sin(t * 8)), 0.2], aL: [0.4, 2.4 + 0.4 * Math.sin(t * 8), 0.3, 0], aR: [0.4, 2.4 - 0.4 * Math.sin(t * 8), 0.3, 0] });
const SWING = t => ({ lean: 0.2, head: -0.1, L: [0.45, -0.2, 0.22], R: [-0.3, 0, 0.22], aL: [0.5, 0.4, 0.5, 0], aR: [0.4 + 2.2 * Math.max(0, Math.sin(t * 10)), 1.0, 0.4, 0.3] });
const CARRYB = ph => { const p = runPose(ph, 0.6); p.lean = 0.45; p.aR = [0.15, 0.25, 0.1, 0]; return p; };

let CREWS = [];
function initCrowd() {
  const cr = makeCrew(CAST.map(o => ({ acc: o.acc || null, tag: o.name, bulk: o.bulk || 0.06 })));
  CAST.forEach((o, i) => { o.c = cr[i]; o.c.seed = i * 7; if (i < 14) o.te = ELIM[i]; if (o.fat) o.c.fat = o.fat; });
  CREWS = cr;
}
function slot(i, t) { const o = CAST[i], h = HOMES[i]; let dx = h[0] + 0.3 * Math.sin(t * 0.8 + i * 1.7), z = h[1] + 0.18 * Math.sin(t * 0.6 + i * 2.3);
  if (o.te !== undefined && o.stage !== false) { const w = ease(prog(t, o.te - 1.6, o.te - (o.lead ?? 0.6) - 0.05)); dx = lerp(dx, o.sx ?? 0.4, w); z = lerp(z, o.sz ?? 0.1, w); }
  return { x: CX(t) + dx, z }; }
const runPh = (i, t) => (CX(t) + HOMES[i][0]) * Math.PI / 1.15 + i * 1.3;
function runDefault(i, t, k = 1) { const c = CAST[i].c, s = slot(i, t); runAt(c, s.x, s.z, runPose(runPh(i, t), k), [1, 0, 0]); return s; }
// act context: d = t - te; s0 = slot when the act starts (te - lead)
function brakeX(o, d, dec = 0.55) { const lead = o.lead ?? 0.6, bk = Math.min(lead, o.bk ?? lead); const run = clamp(d + lead, 0, lead - bk); const m = clamp(d + bk, 0, dec); return o.s0.x + VC * run + VC * (m - m * m / (2 * dec)); }
const alive = t => 15 - ELIM.filter(e => e <= t).length;
function crowdFrame(t) {
  CAST.forEach((o, i) => { const c = o.c; c.tag = null; c.tagA = 1; c.tagCol = '#fff'; c.prop = o.prop || null; c.prop2 = null; c.phoneOn = false; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.flash = 0; c.glowCol = 'rgba(255,255,255,0.22)'; c.glowK = 0.3; c.acc = o.acc || null; c.eyes = null; c.sz = 1;
    if (i === 14) return;
    const lead = o.lead ?? 0.6, d = t - o.te;
    if (d < -lead) runDefault(i, t); else { if (!o.s0) o.s0 = slot(i, o.te - lead); o.act(c, d, o, t, i); }
    if (t > o.te - 0.9 && t < o.te + 2.4 && c.root.visible && !CLEAN) { c.tag = o.name; c.tagA = win(t, o.te - 0.9, o.te + 2.4, 0.2); c.tagCol = t > o.te + 0.2 ? '#a8adb4' : '#fff'; }
  });
  if (t < 4.85 && !CLEAN) CAST.forEach((o, i) => { const c = o.c; if (!c.root.visible) return; c.tag = o.name; c.tagA = win(t, 0.5 + i * 0.07, 4.85, 0.2) * 0.95; c.tagLift = 0; });
}
// generic acts ------------------------------------------------------------
// stop and do something (pose fn), optional grey after `gAt`, optional bubble
const actStop = (pose, o2 = {}) => (c, d, o, t, i) => { const x = brakeX(o, d, o2.dec || 0.55); const da = d + (o.lead ?? 0.6); const p = mixPose(runPose(runPh(i, t), 0.5), typeof pose === 'function' ? pose(t, d) : pose, ease(prog(da, 0.1, 0.5)));
  runAt(c, x, o.s0.z, p, o2.fwd || [1, 0, 0]); if (o2.prop) c.prop = o2.prop; if (o2.phone) c.phoneOn = true; c.grey = prog(d, o2.gA ?? 0.6, o2.gB ?? 1.1);
  if (o2.say) say(c, o2.say, win(d, o2.sayA ?? -0.5, o2.sayB ?? 1.3, 0.15)); if (o2.hideAt !== undefined && d > o2.hideAt) c.root.visible = false; if (o2.fx) o2.fx(c, d, x, o.s0.z, t); };
// yanked away backwards (grabbed by the beast): fly toward -x and up, spin, fade
const actFling = (o2 = {}) => (c, d, o, t, i) => { if (d < 0) { runDefault(i, t); if (o2.pre) o2.pre(c, d, t); return; }
  const s = slot(i, o.te); const dd = Math.min(d, 1.6); const vx = o2.vx ?? -7, vy = o2.vy ?? 6.5, sp = dd * (o2.spin ?? 9);
  applyPose(c, mixPose(FLAIL_P, PANICP(t), 0.3)); orient(c, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]);
  c.root.position.set(s.x + VC * 0.15 + vx * dd, 0.3 + vy * dd - 4.9 * dd * dd * (o2.g ?? 1), s.z + (o2.vz ?? 0) * dd); c.root.visible = true; c.grey = clamp(d / 0.5); c.alpha = 1 - prog(d, 1.1, 1.6); if (d > 1.6) c.root.visible = false; };
const FLAIL_P = { lean: -0.3, head: 0.3, L: [0.6, -0.4, 0.1], R: [0.2, -0.2, 0.1], aL: [1.8, 0.8, 0.3, 0], aR: [2.4, 0.5, 0.2, 0] };
// trip & fall forward, slide, lie there
const actTrip = (o2 = {}) => (c, d, o, t, i) => { if (d < 0) { runDefault(i, t); return; } const s = slot(i, o.te); const u = prog(d, 0, 0.35);
  const x = s.x + VC * Math.min(d, 0.5) * (1 - Math.min(d, 0.5)); const pz = s.z; show(c); applyPose(c, mixPose(runPose(runPh(i, o.te), 1), { lean: 0, head: -0.3, L: [0.3, -0.4, 0.15], R: [0.6, -1.1, 0.15], aL: [2.4, 0.4, 0.4, 0], aR: [2.2, 0.5, 0.3, 0] }, u));
  const b = -Math.PI / 2 * ease(u); orient(c, [Math.cos(b), Math.sin(b), 0], [-Math.sin(b), Math.cos(b), 0]); c.root.position.set(x - 0.47 * Math.sin(b) * 0, Math.max(0.08, 0.02 + 0.47 * (1 - u) * 0) , pz); pelvisAt(c, [x, lerp(0.47, 0.12, ease(u)), pz]);
  c.grey = prog(d, 0.4, 0.9); if (o2.say) say(c, o2.say, win(d, 0.3, 1.6, 0.15)); };
// turned to stone where he stands
const actStone = (pose, o2 = {}) => (c, d, o, t, i) => { const x = d < 0 ? brakeX(o, d, o2.dec || 0.4) : brakeX(o, 0, o2.dec || 0.4); const da = d + (o.lead ?? 0.6); const p = typeof pose === 'function' ? pose(d < 0 ? t : o.te, d) : pose;
  runAt(c, x, o.s0.z, mixPose(runPose(runPh(i, Math.min(t, o.te)), 0.5), p, ease(prog(da, 0.05, 0.45))), o2.fwd || [1, 0, 0]); if (o2.prop) c.prop = o2.prop; if (o2.phone) c.phoneOn = d < 0.2;
  const st = prog(d, 0, 0.5); c.stone = st; c.grey = 0; if (st > 0) { c.bodyCol = mixHex('#f6f7fa', '#9c978a', st); c.shadeCol = mixHex('#d8dce3', '#7c776c', st); }
  if (o2.say) say(c, o2.say, win(d, o2.sayA ?? -0.5, 0.1, 0.12)); };
// sink into the ground / water (clipY)
const actSink = (o2 = {}) => (c, d, o, t, i) => { const x = brakeX(o, d, 0.5); const da = d + (o.lead ?? 0.6); const dep = (o2.depth ?? 1.6) * ease(prog(d, 0, o2.dur ?? 1.0));
  runAt(c, x, o.s0.z + (o2.dz ?? 0) * ease(prog(da, 0, 1.2)), mixPose(runPose(runPh(i, t), 0.5), PANICP(t), ease(prog(d, -0.2, 0.2))), [1, 0, 0], -dep); c.clipY = o2.clip ?? 0.0; c.grey = prog(d, 0.3, 0.8); if (dep > 1.5) c.root.visible = false; };
// burned (charcoal)
const actBurn = (o2 = {}) => (c, d, o, t, i) => { const x = brakeX(o, d, 0.5); const b = prog(d, 0, 0.35); runAt(c, x, o.s0.z, mixPose(runPose(runPh(i, t), 0.5), PANICP(t), b), [1, 0, 0]);
  c.bodyCol = mixHex('#f6f7fa', '#2a2624', b); c.shadeCol = mixHex('#d8dce3', '#1a1614', b); c.olCol = '#050505'; if (d > 0 && d < 1.5) fx.push(['flame', x, 0.1, o.s0.z, 1.6, 1 - prog(d, 0.8, 1.5)]); c.alpha = 1 - prog(d, 1.3, 1.8); if (d > 1.8) c.root.visible = false; };

// ---------- monsters: a giant humanoid on the stickman skeleton (3D meshes on the bones) ----------
function makeGiant(o) { const ch = makeChar(false); const m = o.mat, s = o.s || 3; ch.root.scale.setScalar(s);
  const capM = (par, r, len, mat, y0) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat); g.position.y = y0 === undefined ? -len / 2 : y0; g.castShadow = true; g.receiveShadow = true; par.add(g); return g; };
  ch.torsoM = capM(ch.spine, o.torsoR || 0.13, 0.3, m, 0.25); ch.torsoM.scale.set(o.chestX || 1.0, 1, o.chestZ || 1.35);
  if (o.belly !== false) { const b = blob(ch.spine, (o.torsoR || 0.13) * 1.05, 0.12, (o.torsoR || 0.13) * 1.2, 0.01, 0.05, 0, o.matB || m); }
  for (const sd of ['L', 'R']) { const L = ch.legs[sd], A = ch.arms[sd]; capM(L.hip, o.legR || 0.075, 0.2, o.matL || m); capM(L.knee, (o.legR || 0.075) * 0.85, 0.2, o.matL || m);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.09), o.matF || o.matL || m); ft.position.set(0.04, 0.02, 0); ft.castShadow = true; L.foot.add(ft);
    capM(A.sho, o.armR || 0.06, 0.17, o.matA || m); capM(A.el, (o.armR || 0.06) * 0.85, 0.17, o.matA || m); blob(A.hand, 0.055, 0.055, 0.055, 0, -0.02, 0, o.matH || o.matA || m); }
  ch.headG = new THREE.Group(); ch.headG.position.y = 0.17; ch.neck.add(ch.headG); if (o.head) o.head(ch.headG, ch); return ch; }
// chain of spheres following a path fn(u) -> [x,y,z], radius fn(u)
function makeChain(n, mat, par = scene) { const g = new THREE.Group(); par.add(g); const L = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat); m.castShadow = true; g.add(m); L.push(m); } return { g, L }; }
function setChain(ch, path, rad) { const n = ch.L.length; ch.L.forEach((m, i) => { const u = i / (n - 1); const p = path(u); m.position.set(p[0], p[1], p[2]); m.scale.setScalar(rad(u)); }); }

// ---------- camera presets ----------
const chaseCam = (t, o = {}) => { const x = CX(t); return { cp: [x + (o.back ?? 7.2), o.h ?? 3.0, (o.side ?? 0.4) + 0.5 * Math.sin(t * 0.25)], look: [x - (o.look ?? 4.5), o.ly ?? 1.5, 0.25 * Math.sin(t * 0.3)], fov: o.fov ?? 58 }; };
const mixCam = (a, b, u) => ({ cp: lerp3(a.cp, b.cp, u), look: lerp3(a.look, b.look, u), fov: lerp(a.fov, b.fov, u) });

// ---------- frame ----------
let BLOOM = 0.4, SHAKE = t => 0;
function crowdUI(t) {
  if (CLEAN) return; topShade(); const hy = TT ? 230 : 160, cy = hy + 120;
  survivorsPill(t, hy, alive(t), ELIM, WIN_LABEL, D2 + 0.15, D2);
  cap(`15 RAN FROM ${MONSTER}.`, win(t, 0.35, 2.55), cy + 10, '#fff', 54); cap('ONLY ONE SURVIVES.', win(t, 2.65, 4.8), cy + 10, '#fff', 54); cap('GUESS WHO?', win(t, 3.1, 4.8), cy + 80, RED, 64);
  CAST.forEach((o, i) => { if (i === 14) return; const a = win(t, o.te - 0.05, Math.min(o.te + 1.75, (ELIM[i + 1] || 99) - 0.05), 0.12); if (a <= 0) return; const sc = 1 + 0.25 * pulse(t, o.te, 0.12);
    octx.save(); octx.translate(W / 2, cy + 10); octx.scale(sc, sc); text(o.name, 0, 0, 60, 900, '#e8eaee', 4, a, 'center', 'rgba(0,0,0,.95)'); octx.restore(); text(o.reason, W / 2, cy + 78, 38, 900, RED, 2, a, 'center', REDA(.8)); });
  cap('TWO LEFT.', win(t, 28.45, 29.95), cy + 10, '#fff', 56);
  for (const [a, b, s, col, sz, dy] of (window.CAPS || [])) cap(s, win(t, a, b), cy + (dy || 10), col || '#fff', sz || 54);
}
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); crowdFrame(t);
  const cam = WORLD(t);
  const shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + ELIM.reduce((s, e) => s + 0.035 * pulse(t, e, 0.2), 0) + 0.02 + SHAKE(t);
  render3D(cam, shk, BLOOM);
  drawFx(t); drawChars(t); drawFx2(t);
  if (window.POST) POST(t);
  vignette(0.5); lowPoint(t, 30.6, 32.78); crowdUI(t);
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + (window.FLASH ? FLASH(t) : 0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
// thin glowing ray (gaze, laser, reflection)
FXK.ray = (f, t) => { const [, x0, y0, z0, x1, y1, z1, a, col = '140,255,140', w = 0.05] = f; const q0 = scrW(x0, y0, z0), q1 = scrW(x1, y1, z1); if (q0.z > 1 || q1.z > 1 || a <= 0) return; const k = (kAt(q0) + kAt(q1)) / 2;
  octx.save(); octx.globalCompositeOperation = 'lighter'; octx.lineCap = 'round'; for (const [ww, aa] of [[6, 0.15], [2.5, 0.35], [1, 0.9]]) { octx.strokeStyle = `rgba(${col},${aa * a})`; octx.lineWidth = Math.max(2, w * k * ww); octx.beginPath(); octx.moveTo(q0.x, q0.y); octx.lineTo(q1.x, q1.y); octx.stroke(); }
  for (const q of [q0, q1]) { const r = Math.max(8, 0.25 * kAt(q)); const g = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); g.addColorStop(0.3, `rgba(${col},${0.6 * a})`); g.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = g; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); } octx.restore(); };
// ================= 2D TOON CREATURES: flat colour + thick dark outline, drawn over the 3D world (house stickman style) =================
const TOL = '#0a0c10';
const WPo = o => o.getWorldPosition(new THREE.Vector3());
const SP = v => scrW(v.x, v.y, v.z);
const PS = v => { const q = SP(v); return [q.x, q.y]; };
function hideMeshes(o) { o.traverse(m => { if (m.isMesh) m.visible = false; }); }
let TS = [];
const tbegin = () => { TS = []; };
// tapered polyline -> outlined polygon. pts: screen [[x,y]], w: px number | array | fn(u)
function tcapPts(sp, w) { const n = sp.length; const W_ = i => typeof w === 'number' ? w : Array.isArray(w) ? w[i] : w(i / (n - 1)); const L = [], Rr = [];
  for (let i = 0; i < n; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const ln = Math.hypot(dx, dy) || 1; dx /= ln; dy /= ln; const ww = W_(i) / 2; L.push([sp[i][0] - dy * ww, sp[i][1] + dx * ww]); Rr.push([sp[i][0] + dy * ww, sp[i][1] - dx * ww]); }
  const e = sp[n - 1], st = sp[0], we = W_(n - 1) / 2, ws = W_(0) / 2, out = [...L]; const a1 = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]);
  for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; out.push([e[0] + Math.cos(an) * we, e[1] + Math.sin(an) * we]); } out.push(...Rr.reverse());
  const a2 = Math.atan2(Rr[n - 1][1] - st[1], Rr[n - 1][0] - st[0]); for (let i = 1; i < 8; i++) { const an = a2 - Math.PI * i / 8; out.push([st[0] + Math.cos(an) * ws, st[1] + Math.sin(an) * ws]); } return out; }
const tcap = (sp, w, col, o = {}) => (TS.push({ p: tcapPts(sp, w), col, ...o }), TS[TS.length - 1]);
const tpoly = (pts, col, o = {}) => (TS.push({ p: pts, col, ...o }), TS[TS.length - 1]);
const tell = (x, y, rx, ry, rot, col, o = {}) => (TS.push({ e: [x, y, rx, ry, rot], col, ...o }), TS[TS.length - 1]);
const tdo = fn => TS.push({ fn });  // custom draw call (details), in order
function tpath(s) { octx.beginPath(); if (s.e) octx.ellipse(s.e[0], s.e[1], Math.max(0.1, s.e[2]), Math.max(0.1, s.e[3]), s.e[4], 0, 7); else { octx.moveTo(s.p[0][0], s.p[0][1]); for (let i = 1; i < s.p.length; i++) octx.lineTo(s.p[i][0], s.p[i][1]); octx.closePath(); } }
// volume shading + fur/scale texture inside a shape (clipped): darker belly side, rim light on top, short strokes
function tbox(s) { if (s.e) { const r = Math.max(s.e[2], s.e[3]); return [s.e[0] - r, s.e[1] - r, s.e[0] + r, s.e[1] + r]; } let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of s.p) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a, b, c, d]; }
let TBB = null;
function tshade(s, ol, idx) { const [x0, y0, x1, y1] = tbox(s); const w = x1 - x0, h = y1 - y0; if (Math.max(w, h) < ol * 5 || typeof s.col !== 'string' || s.col[0] !== '#') return; const [X0, Y0, X1, Y1] = TBB; const H = Y1 - Y0;
  octx.save(); tpath(s); octx.clip(); const g = octx.createLinearGradient(X0, Y0, X0 + (X1 - X0) * 0.25, Y1); g.addColorStop(0, 'rgba(255,248,230,0.26)'); g.addColorStop(0.2, 'rgba(255,248,230,0.0)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(0.62, 'rgba(12,8,24,0.22)'); g.addColorStop(1, 'rgba(12,8,24,0.48)'); octx.fillStyle = g; octx.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  if (s.tex !== false) { const sp = Math.max(ol * 4.2, Math.max(X1 - X0, H) / 34); octx.strokeStyle = 'rgba(10,6,16,0.22)'; octx.lineWidth = Math.max(1.2, ol * 0.42); octx.lineCap = 'round';
    for (let gy = Math.floor((y0 - Y0) / sp); gy * sp + Y0 < y1; gy++) for (let gx = Math.floor((x0 - X0) / sp); gx * sp + X0 < x1; gx++) { const r1 = rnd(gx * 7.3 + gy * 13.1), r2 = rnd(gx * 3.1 + gy * 5.7 + 2); if (r1 < 0.35) continue; const px = X0 + (gx + r2) * sp, py = Y0 + (gy + r1) * sp * (gy % 2 ? 1 : 0.9), L = sp * (0.45 + 0.3 * r2);
      octx.beginPath(); octx.moveTo(px, py); octx.quadraticCurveTo(px + L * 0.55, py + L * 0.1, px + L * 0.9, py + L * 0.5); octx.stroke(); } }
  octx.restore(); }
function tend(ol, glow, alpha = 1) { { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of TS) if (!q.fn && !q.flat) { const B = tbox(q); a = Math.min(a, B[0]); b = Math.min(b, B[1]); c = Math.max(c, B[2]); d = Math.max(d, B[3]); } TBB = [a, b, c, d]; } octx.save(); octx.globalAlpha *= alpha; octx.lineJoin = 'round'; octx.lineCap = 'round';
  if (glow) { octx.shadowColor = glow; octx.shadowBlur = ol * 6; } octx.fillStyle = TOL; octx.strokeStyle = TOL; octx.lineWidth = ol * 2;
  for (const s of TS) if (!s.fn && !s.no) { tpath(s); octx.fill(); octx.stroke(); } octx.shadowBlur = 0;
  for (const s of TS) { if (s.fn) { octx.save(); s.fn(); octx.restore(); continue; } tpath(s); if (!s.no) { octx.strokeStyle = TOL; octx.lineWidth = ol * (s.olk || 0.9); octx.stroke(); } if (s.glow) { octx.shadowColor = s.glow; octx.shadowBlur = ol * 5; } octx.fillStyle = s.col; octx.fill(); octx.shadowBlur = 0; if (!s.flat && window.TSHADE !== false) tshade(s, ol, TS.indexOf(s)); }
  octx.restore(); TS = []; }
// draw a humanoid-skeleton giant (makeGiant / makeChar) as a 2D toon. o: colours/widths (metres, unscaled) + callbacks back/mid/head/front
// insert midpoints so limbs bulge (thigh/calf, upper arm/forearm)
const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const limb = (p, w0, w1, w2, kb = 1.0) => [[p[0], mid2(p[0], p[1]), p[1], mid2(p[1], p[2]), p[2]], [w0 * 1.15, w0 * 1.2 * kb, w1 * 0.85, w1 * 0.95 * kb, w2 * 0.75]];
function toonGiant(ch, o) { ch.root.updateMatrixWorld(true); const s = ch.root.scale.x; const pel = WPo(ch.pelvis), nk = WPo(ch.neck); const qp = SP(pel); if (qp.z > 1) return; const k = kAt(qp); const m = w => w * s * k;
  const f = new THREE.Vector3(1, 0, 0).transformDirection(ch.root.matrixWorld); const q2 = SP(pel.clone().add(f)); const fs = clamp((q2.x - qp.x) / Math.max(1, k), -1, 1);
  const sides = ['L', 'R'].map(sd => ({ sd, d: WPo(ch.legs[sd].hip).distanceTo(camera.position) + WPo(ch.arms[sd].sho).distanceTo(camera.position) })).sort((a, b) => b.d - a.d).map(a => a.sd);
  const C = { ch, s, k, m, fs, f, pel, nk, sides, ol: Math.max(3, (o.olW || 0.022) * k * s / 2.5 * 2.5) };
  const ol = Math.max(2.5, 0.05 * k * Math.min(s, 3) / 2.2);  C.ol = ol;
  const legC = o.legCol || o.col, armC = o.armCol || o.col;
  const drawLeg = sd => { if (o.legs === false) return; const L = ch.legs[sd]; const h = WPo(L.hip), kn = WPo(L.knee), ft = WPo(L.foot); const toe = ft.clone().add(f.clone().multiplyScalar((o.footL || 0.12) * s)); toe.y = Math.max(toe.y, ft.y - 0.02);
    const [lp, lw_] = limb([h, kn, ft].map(PS), m(o.legW || 0.12), m((o.legW || 0.12) * 0.85), m((o.legW || 0.12) * 0.65)); tcap(lp, lw_, sd === sides[0] ? (o.legCol2 || shade(legC)) : legC); if (o.feet !== false) tcap([ft, toe].map(PS), m((o.legW || 0.12) * 0.7), o.footCol || (sd === sides[0] ? shade(legC) : legC)); };
  const drawArm = sd => { if (o.arms === false) return; const A = ch.arms[sd]; const a = WPo(A.sho), e = WPo(A.el), hd = WPo(A.hand); const aw = o.armW || 0.09;
    const [ap, aw_] = limb([a, e, hd].map(PS), m(aw), m(aw * 0.85), m(aw * 0.7)); tcap(ap, aw_, sd === sides[0] ? (o.armCol2 || shade(armC)) : armC); const hp = PS(hd); tell(hp[0], hp[1], m(aw * 0.62), m(aw * 0.62), 0, o.handCol || (sd === sides[0] ? shade(armC) : armC)); if (o.hand) o.hand(C, sd, hd, sd === sides[0]); };
  if (o.shadow !== false) { const g = SP(new THREE.Vector3(pel.x, 0.02, pel.z)); tdo(() => { octx.globalAlpha *= 0.3; octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(g.x, g.y, m(o.shadowR || 0.35), m((o.shadowR || 0.35) * 0.12), 0, 0, 7); octx.fill(); }); }
  if (o.back) o.back(C); drawLeg(sides[0]); drawArm(sides[0]); if (o.behind) o.behind(C);
  const mid = pel.clone().lerp(nk, 0.6); const top = nk.clone(); const tw = [m(o.hipW || 0.2), m(o.chestW || 0.26), m(o.neckW || 0.15)];
  C.torso = tcap([pel, mid, top].map(PS), tw, o.bodyCol || o.col); if (o.mid) o.mid(C);
  drawLeg(sides[1]); const H = WPo(ch.headG); C.H = PS(H); C.Hw = H; C.r = m(o.headR || 0.15); if (o.head) o.head(C); drawArm(sides[1]); if (o.front) o.front(C);
  return C; }
function shade(col, k = 0.78) { const c = new THREE.Color(col); c.multiplyScalar(k); return '#' + c.getHexString(); }
function greyed(col, g) { if (!g) return col; const c = new THREE.Color(col), gr = new THREE.Color('#8e8a82'); return '#' + c.lerp(gr, g).getHexString(); }
// a chain of world points (makeChain) -> tapered toon capsule, widths from mesh scale (radius) in perspective
function chainPts(ch) { return ch.L.map(mm => mm.position.clone()); }
function toonChain(pts, radFn, col, o = {}) { const sp = pts.map(PS); const w = pts.map((p, i) => 2 * radFn(i / (pts.length - 1)) * kAt(SP(p))); return tcap(sp, w, col, o); }
// generic cartoon face on a round head: eyes shifted toward the facing side, angry brows, mouth (+fangs)
function toonFace(C, o = {}) { const { H, r, fs } = C; const g = o.grey || 0; const sh = fs * (o.shift ?? 0.32), sep = (o.sep ?? 0.34) * (1 - 0.35 * Math.abs(fs)), ey = (o.ey ?? -0.08);
  tdo(() => { octx.lineCap = 'round'; const eyes = [-1, 1].map(s2 => [sh + s2 * sep, ey]);
    for (const [ex, yy] of eyes) { const x = H[0] + ex * r, y = H[1] + yy * r, er = r * (o.eyeR || 0.17);
      octx.fillStyle = g > 0.5 ? '#d8d4cc' : (o.eye || '#fff'); octx.shadowColor = o.glow || 'rgba(0,0,0,0)'; octx.shadowBlur = g > 0.5 ? 0 : (o.glowK || 0) * r; octx.beginPath(); octx.ellipse(x, y, er, er * (o.eyeH || 0.85), 0, 0, 7); octx.fill(); octx.shadowBlur = 0;
      octx.strokeStyle = TOL; octx.lineWidth = Math.max(2, r * 0.06); octx.stroke();
      octx.fillStyle = o.pupil || TOL; octx.beginPath(); if (o.slit) octx.ellipse(x + fs * er * 0.3, y, er * 0.22, er * 0.7, 0, 0, 7); else octx.arc(x + fs * er * 0.35, y + er * 0.05, er * 0.45, 0, 7); octx.fill();
      if (o.brow !== false) { octx.strokeStyle = TOL; octx.lineWidth = r * 0.1; const inner = ex < sh ? 1 : -1; octx.beginPath(); octx.moveTo(x - inner * er * 1.1, y - er * 1.45); octx.lineTo(x + inner * er * 1.0, y - er * (o.sad ? 1.7 : 0.95)); octx.stroke(); } }
    if (o.mouth !== false) { const mx = H[0] + sh * r * 1.1, my = H[1] + r * (o.my ?? 0.42), mw = r * (o.mw || 0.34), op = o.open || 0; octx.fillStyle = '#3a0c10'; octx.strokeStyle = TOL; octx.lineWidth = Math.max(2, r * 0.07);
      octx.beginPath(); octx.moveTo(mx - mw, my); octx.quadraticCurveTo(mx, my + r * (0.06 + 0.5 * op) * (o.smile === false ? 0 : 1) - (o.frown ? r * 0.14 : 0), mx + mw, my); if (op > 0.05) { octx.quadraticCurveTo(mx, my - r * 0.04, mx - mw, my); octx.fill(); } octx.stroke();
      if (o.fangs) { octx.fillStyle = '#fff'; for (const s2 of [-0.55, 0.55]) { octx.beginPath(); octx.moveTo(mx + s2 * mw - r * 0.05, my - r * 0.01); octx.lineTo(mx + s2 * mw, my + r * (0.14 + 0.1 * op)); octx.lineTo(mx + s2 * mw + r * 0.05, my - r * 0.01); octx.closePath(); octx.fill(); octx.lineWidth = Math.max(1.5, r * 0.03); octx.stroke(); } } } }); }
const L2S = (o, x, y, z) => PS(o.localToWorld(new THREE.Vector3(x, y, z)));
// ---------- generic 2D quadruped (dog / lion / bull ...). Q: {x, y, z, s, d(+1 faces +x), ph, run(0..1), lie(0..1), leap} ----------
function toonQuad(Q, o) { const s = Q.s, d = Q.d ?? 1, run = Q.run ?? 1, lie = Q.lie || 0;
  const L = (lx, ly) => PS(new THREE.Vector3(Q.x + d * lx * s, (Q.y || 0) + ly * s, Q.z)); const q0 = SP(new THREE.Vector3(Q.x, (Q.y || 0) + 0.5 * s, Q.z)); if (q0.z > 1) return; const k = kAt(q0) * s; const m = w => w * k;
  const ph = Q.ph || 0, c = Math.cos(ph), sn = Math.sin(ph); const flex = 0.5 * (1 - c) * run; const bob = 0.04 * Math.sin(2 * ph) * run;
  const Hh = [-0.5 + 0.1 * flex, lerp(0.72 + bob + 0.03 * sn * run, 0.3, lie)], Sh = [0.45 - 0.06 * flex, lerp(0.8 + bob - 0.02 * sn * run, 0.36, lie)];
  const leg = (root, a, b, l1, l2, back) => { const e = [root[0] + l1 * Math.sin(a), root[1] - l1 * Math.cos(a)]; const a2 = back ? a + b : a - b; return [root, e, [e[0] + l2 * Math.sin(a2), e[1] - l2 * Math.cos(a2)]]; };
  const legs = []; for (const [far, off] of [[1, 0.45], [0, 0]]) { let fa, fb, ra, rb;
    if (Q.leap) { fa = 1.2; fb = 0.3; ra = -1.0; rb = 0.3; } else { const pf = ph + off, pr = ph + off + 0.3; fa = 0.8 * Math.cos(pf) * run + (far ? 0.06 : -0.03) * (1 - run); fb = 0.15 + 1.3 * Math.max(0, -Math.sin(pf)) * run; ra = -0.8 * Math.cos(pr) * run + 0.08; rb = 0.45 + 0.8 * Math.max(0, Math.sin(pr)) * run; }
    let F = leg([Sh[0] - 0.05, Sh[1] - 0.2], fa, fb, 0.36, 0.34, true), Rr = leg([Hh[0] + 0.06, Hh[1] - 0.12], ra, rb, 0.36, 0.38, false);
    if (lie > 0) { const Fl = [F[0], [Sh[0] + 0.15, 0.12], [Sh[0] + 0.5 - far * 0.08, 0.05]], Rl = [Rr[0], [Hh[0] + 0.32, 0.14], [Hh[0] + 0.05 + far * 0.05, 0.05]]; F = F.map((p, i) => [lerp(p[0], Fl[i][0], lie), lerp(p[1], Fl[i][1], lie)]); Rr = Rr.map((p, i) => [lerp(p[0], Rl[i][0], lie), lerp(p[1], Rl[i][1], lie)]); }
    legs.push({ far, F, R: Rr }); }
  const C = { L, k, m, Hh, Sh, d, s, ol: Math.max(2.5, 0.022 * k), Q };
  const col = o.col, col2 = o.col2 || shade(o.col), lw = o.legW || 0.15;
  const drawLegs = (lg, cc) => { { const [p1, w1] = limb(lg.R.map(p => L(...p)), m(lw * 1.7), m(lw * 0.95), m(lw * 0.7), 1.05); tcap(p1, w1, cc); const [p2, w2] = limb(lg.F.map(p => L(...p)), m(lw * 1.35), m(lw * 0.85), m(lw * 0.7)); tcap(p2, w2, cc); }
    for (const p of [lg.R[2], lg.F[2]]) { const q = L(p[0] + 0.04, p[1] - 0.01); tell(q[0], q[1], m(lw * 0.6), m(lw * 0.38), 0, o.pawCol || cc); } };
  if (o.shadow !== false) { const g = L(0, -(Q.y || 0) / s + 0.01); tdo(() => { octx.globalAlpha *= 0.3 * (1 - clamp((Q.y || 0) / 1.5)); octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(g[0], g[1], m(0.75), m(0.08), 0, 0, 7); octx.fill(); }); }
  if (o.back) o.back(C); drawLegs(legs[0], col2);
  const tb = [Hh[0] - 0.05, Hh[1] + 0.02]; const sw = run ? sn : Math.sin(T_ * 2.2) * 0.6; const tl = o.tailL || 0.6;
  if (o.tail !== false) tcap([tb, [tb[0] - tl * 0.45, tb[1] + 0.1 + 0.06 * sw], [tb[0] - tl * 0.8, tb[1] + 0.05 + 0.14 * sw - 0.2 * lie], [tb[0] - tl, tb[1] - 0.05 + 0.18 * sw - 0.25 * lie]].map(p => L(...p)), [m(0.1), m(0.08), m(0.06), m(0.04)], o.tailCol || col);
  if (o.behind) o.behind(C);
  const Mm = [(Hh[0] + Sh[0]) / 2, (Hh[1] + Sh[1]) / 2 + 0.05 * (1 - lie)]; C.body = tcap([Hh, Mm, Sh].map(p => L(...p)), [m(o.hipW || 0.36), m(o.midW || 0.36), m(o.chestW || 0.44)], col);
  if (o.mid) o.mid(C); drawLegs(legs[1], col); if (o.front) o.front(C); return C; }
// ================= PAINTED 2D WORLD: layered parallax silhouettes, moon, fog, ground, film grain. Uses the 3D camera only for projection. =================
const INK = '#120c0a';
const mixC = (a, b, k) => { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, k).getHexString(); };
const rgbaC = (c, a) => { const C = new THREE.Color(c); return `rgba(${Math.round(C.r * 255)},${Math.round(C.g * 255)},${Math.round(C.b * 255)},${a})`; };
// visible world-x range at depth z
function xRange(z, pad = 1.25) { const d = Math.max(1, camera.position.z - z); const hw = d * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * (W / HH) * pad; const v = new THREE.Vector3(); camera.getWorldDirection(v); const cx = camera.position.x + v.x / Math.max(0.2, -v.z) * d; return [cx - hw - 2, cx + hw + 2]; }
const G = (x, y, z) => scrW(x, y, z);
// ---------- silhouette painters (screen px; gx,gy = ground point, k = px per metre) ----------
function pPine(gx, gy, k, h, col, sd) { octx.fillStyle = col; octx.beginPath(); const n = 5; octx.moveTo(gx - 0.08 * k, gy); octx.lineTo(gx - 0.08 * k, gy - h * 0.15 * k);
  for (let i = 0; i < n; i++) { const y = gy - h * k * (0.15 + 0.85 * i / n), w = h * k * 0.32 * (1 - i / n) + 0.2 * k; octx.lineTo(gx - w, y); octx.lineTo(gx - w * 0.35, y - h * k * 0.12); } octx.lineTo(gx, gy - h * k);
  for (let i = n - 1; i >= 0; i--) { const y = gy - h * k * (0.15 + 0.85 * i / n), w = h * k * 0.32 * (1 - i / n) + 0.2 * k; octx.lineTo(gx + w * 0.35, y - h * k * 0.12); octx.lineTo(gx + w, y); } octx.lineTo(gx + 0.08 * k, gy - h * 0.15 * k); octx.lineTo(gx + 0.08 * k, gy); octx.fill(); }
function pBranch(x, y, len, ang, w, depth, sd) { const x2 = x + Math.cos(ang) * len, y2 = y - Math.sin(ang) * len; octx.lineWidth = w; octx.beginPath(); octx.moveTo(x, y); octx.quadraticCurveTo((x + x2) / 2 + (rnd(sd) - 0.5) * len * 0.3, (y + y2) / 2, x2, y2); octx.stroke();
  if (depth > 0) { const n = 2 + (rnd(sd + 1) > 0.5 ? 1 : 0); for (let i = 0; i < n; i++) pBranch(x2, y2, len * (0.55 + 0.2 * rnd(sd + i * 3)), ang + (rnd(sd + i * 7) - 0.5) * 1.6, w * 0.6, depth - 1, sd * 1.7 + i * 13); } }
function pDead(gx, gy, k, h, col, sd) { octx.strokeStyle = col; octx.lineCap = 'round'; pBranch(gx, gy, h * k * 0.55, Math.PI / 2 + (rnd(sd) - 0.5) * 0.3, h * k * 0.07, 3, sd + 1); }
function pPalm(gx, gy, k, h, col, sd) { const lean = (rnd(sd) - 0.5) * 0.6; const tx = gx + lean * h * k, ty = gy - h * k; octx.strokeStyle = col; octx.lineCap = 'round'; octx.lineWidth = h * k * 0.045; octx.beginPath(); octx.moveTo(gx, gy); octx.quadraticCurveTo(gx + lean * h * k * 0.2, gy - h * k * 0.5, tx, ty); octx.stroke();
  octx.fillStyle = col; for (let i = 0; i < 7; i++) { const a = -0.3 + i / 6 * (Math.PI + 0.6) + (rnd(sd + i) - 0.5) * 0.3, L = h * k * (0.38 + 0.15 * rnd(sd + i * 2)); const ex = tx + Math.cos(a) * L, ey = ty - Math.sin(a) * L * 0.55 + L * 0.35; octx.beginPath(); octx.moveTo(tx, ty); octx.quadraticCurveTo((tx + ex) / 2, Math.min(ty, ey) - L * 0.25, ex, ey); octx.quadraticCurveTo((tx + ex) / 2, Math.min(ty, ey) - L * 0.05, tx, ty + 0.02 * k); octx.fill(); } }
function pFern(gx, gy, k, h, col, sd) { octx.fillStyle = col; for (let i = 0; i < 6; i++) { const a = 0.4 + i / 5 * (Math.PI - 0.8) + (rnd(sd + i) - 0.5) * 0.3, L = h * k * (0.7 + 0.3 * rnd(sd + i)); const ex = gx + Math.cos(a) * L, ey = gy - Math.sin(a) * L * 0.8; octx.beginPath(); octx.moveTo(gx, gy); octx.quadraticCurveTo((gx + ex) / 2 - Math.cos(a) * L * 0.1, ey - L * 0.15, ex, ey + L * 0.1); octx.quadraticCurveTo((gx + ex) / 2, ey + L * 0.05, gx + 0.03 * k, gy); octx.fill(); } }
function pReeds(gx, gy, k, h, col, sd) { octx.strokeStyle = col; octx.fillStyle = col; octx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = gx + (rnd(sd + i) - 0.5) * 0.8 * k, hh = h * k * (0.6 + 0.4 * rnd(sd + i * 3)), b = (rnd(sd + i * 5) - 0.5) * 0.3 * hh + Math.sin(T_ * 1.3 + i + sd) * 0.03 * hh;
  octx.lineWidth = Math.max(1, 0.035 * k); octx.beginPath(); octx.moveTo(x, gy); octx.quadraticCurveTo(x + b * 0.3, gy - hh * 0.6, x + b, gy - hh); octx.stroke(); if (i % 2 === 0) { octx.beginPath(); octx.ellipse(x + b * 0.85, gy - hh * 0.85, 0.05 * k, 0.17 * k, b / hh, 0, 7); octx.fill(); } } }
function pGrass(gx, gy, k, h, col, sd) { octx.fillStyle = col; octx.beginPath(); octx.moveTo(gx - 0.5 * h * k, gy); for (let i = 0; i < 9; i++) { const x = gx + (i / 8 - 0.5) * h * k, hh = h * k * (0.4 + 0.6 * rnd(sd + i)), b = (rnd(sd + i * 2) - 0.5) * 0.5 * hh + Math.sin(T_ * 2 + i + sd) * 0.04 * hh; octx.lineTo(x - 0.03 * k, gy); octx.lineTo(x + b, gy - hh); octx.lineTo(x + 0.03 * k, gy); } octx.lineTo(gx + 0.5 * h * k, gy); octx.fill(); }
function pRock(gx, gy, k, h, col, sd) { octx.fillStyle = col; octx.beginPath(); const n = 7; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; const r = h * k * (0.7 + 0.3 * rnd(sd + i)); octx.lineTo(gx - Math.cos(a) * r * 1.4, gy - Math.sin(a) * r); } octx.fill(); }
function pGrave(gx, gy, k, h, col, sd) { octx.fillStyle = col; const w = h * k * 0.5, hh = h * k; if (rnd(sd) < 0.45) { octx.fillRect(gx - 0.06 * hh, gy - hh, 0.12 * hh, hh); octx.fillRect(gx - 0.3 * hh, gy - hh * 0.72, 0.6 * hh, 0.12 * hh); } else { octx.beginPath(); octx.moveTo(gx - w / 2, gy); octx.lineTo(gx - w / 2, gy - hh + w / 2); octx.arc(gx, gy - hh + w / 2, w / 2, Math.PI, 0); octx.lineTo(gx + w / 2, gy); octx.fill(); } }
function pCastle(gx, gy, k, h, col, sd, lit) { octx.fillStyle = col; const u = h * k; const tw = [[-1.2, 0.75, 0.22], [-0.6, 1.0, 0.18], [0, 1.25, 0.26], [0.55, 0.9, 0.2], [1.1, 0.7, 0.22]];
  octx.fillRect(gx - 1.3 * u, gy - 0.5 * u, 2.6 * u, 0.5 * u); for (const [ox, th, w] of tw) { const x = gx + ox * u; octx.fillRect(x - w * u, gy - th * u, 2 * w * u, th * u); octx.beginPath(); octx.moveTo(x - w * u * 1.25, gy - th * u); octx.lineTo(x, gy - (th + 0.35) * u); octx.lineTo(x + w * u * 1.25, gy - th * u); octx.fill(); }
  for (let i = 0; i < 13; i++) octx.fillRect(gx - 1.3 * u + i * 0.2 * u, gy - 0.58 * u, 0.1 * u, 0.08 * u);
  if (lit) { octx.fillStyle = lit; for (let i = 0; i < 7; i++) { if (rnd(sd + i) < 0.4) continue; const [ox, th] = tw[i % 5]; octx.fillRect(gx + ox * u - 0.03 * u, gy - th * u * (0.4 + 0.4 * rnd(sd + i * 3)), 0.06 * u, 0.09 * u); } } }
function pHouses(gx, gy, k, h, col, sd, lit) { octx.fillStyle = col; const u = h * k; let x = gx - 1.2 * u; for (let i = 0; i < 4; i++) { const w = u * (0.45 + 0.3 * rnd(sd + i)), hh = u * (0.5 + 0.7 * rnd(sd + i * 2)); octx.fillStyle = col; octx.fillRect(x, gy - hh, w, hh); octx.beginPath(); octx.moveTo(x - 0.05 * u, gy - hh); octx.lineTo(x + w / 2, gy - hh - 0.3 * u); octx.lineTo(x + w + 0.05 * u, gy - hh); octx.fill();
  if (lit) { octx.fillStyle = lit; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) if (rnd(sd + i * 9 + r * 3 + c) > 0.55) octx.fillRect(x + w * (0.2 + 0.45 * c), gy - hh + hh * (0.18 + 0.27 * r), w * 0.18, hh * 0.12); } x += w + 0.08 * u; } }
const PAINTERS = { pine: pPine, dead: pDead, palm: pPalm, fern: pFern, reeds: pReeds, grass: pGrass, rock: pRock, grave: pGrave, castle: pCastle, houses: pHouses };
// ---------- world layer of repeated silhouettes ----------
function layer(z, spacing, kind, col, hMin, hMax, seed, o = {}) { const [a, b] = xRange(z); const f = PAINTERS[kind]; for (let i = Math.floor(a / spacing); i <= Math.ceil(b / spacing); i++) { if (o.dens && rnd(i * 3.3 + seed) > o.dens) continue; const x = i * spacing + (rnd(i * 1.7 + seed) - 0.5) * spacing * 0.8, zz = z + (rnd(i * 2.9 + seed) - 0.5) * (o.zj || 0);
  const q = G(x, 0, zz); if (q.z > 1) continue; const k = kAt(q); f(q.x, q.y, k, lerp(hMin, hMax, rnd(i * 5.1 + seed)), col, i * 7 + seed, o.lit); } }
// mountain / hill ridge as a filled band
function ridge(z, col, amp, base, seed, jag = 1) { const [a, b] = xRange(z, 1.5); const n = 90; octx.fillStyle = col; octx.beginPath(); let first = true;
  for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); const y = base + amp * (0.5 + 0.35 * Math.sin(x * 0.045 + seed) + 0.25 * Math.sin(x * 0.11 + seed * 2) * jag + 0.12 * Math.sin(x * 0.37 + seed * 3) * jag); const q = G(x, y, z); first ? octx.moveTo(q.x, q.y) : octx.lineTo(q.x, q.y); first = false; }
  const qb = G(b, -2, z), qa = G(a, -2, z); octx.lineTo(qb.x, Math.max(qb.y, OFFY + HH)); octx.lineTo(qa.x, Math.max(qa.y, OFFY + HH)); octx.fill(); }
function fogBand(yWorld, z, h, col, a) { const q = G(camera.position.x, yWorld, z); const k = kAt(q); const gr = octx.createLinearGradient(0, q.y - h * k, 0, q.y + h * k); gr.addColorStop(0, rgbaC(col, 0)); gr.addColorStop(0.5, rgbaC(col, a)); gr.addColorStop(1, rgbaC(col, 0)); octx.fillStyle = gr; octx.fillRect(0, q.y - h * k, W, 2 * h * k); }
// ---------- full painted background ----------
// TH: { sky:[top, mid, horizon], moon:{x,y,r,col}, stars, far:{kind:'ridge'|..., col}, layers:[[z, spacing, kind, col, hMin, hMax, opts]], ground:[near, far], path, fog, embers, rain, fg:[kind, col, spacing] }
function paintBG(t, TH) { const y0 = OFFY, hh = HH; const hz = G(camera.position.x, 0, -400).y;
  const g = octx.createLinearGradient(0, y0, 0, Math.max(hz, y0 + 10)); g.addColorStop(0, TH.sky[0]); g.addColorStop(0.6, TH.sky[1]); g.addColorStop(1, TH.sky[2]); octx.fillStyle = g; octx.fillRect(0, y0, W, hh);
  if (TH.stars) { octx.fillStyle = '#fff'; for (let i = 0; i < TH.stars; i++) { octx.globalAlpha = 0.25 + 0.5 * rnd(i + 2) * (0.7 + 0.3 * Math.sin(t * 3 + i)); const x = ((rnd(i) * W * 1.3 - camera.position.x * 0.6) % W + W) % W, y = y0 + rnd(i + 1) * (hz - y0) * 0.8; octx.fillRect(x, y, 2, 2); } octx.globalAlpha = 1; }
  if (TH.moon) { const M = TH.moon; const mx = M.x * W, my = y0 + M.y * hh, r = M.r * hh; const mg = octx.createRadialGradient(mx, my, r * 0.8, mx, my, r * 5); mg.addColorStop(0, rgbaC(M.col, 0.45)); mg.addColorStop(1, rgbaC(M.col, 0)); octx.fillStyle = mg; octx.fillRect(mx - r * 5, my - r * 5, r * 10, r * 10);
    octx.fillStyle = M.col; octx.beginPath(); octx.arc(mx, my, r, 0, 7); octx.fill(); if (M.craters !== false) { octx.fillStyle = rgbaC('#000', 0.12); for (let i = 0; i < 6; i++) { octx.beginPath(); octx.arc(mx + (rnd(i + 40) - 0.5) * r * 1.2, my + (rnd(i + 41) - 0.5) * r * 1.2, r * (0.08 + 0.12 * rnd(i + 42)), 0, 7); octx.fill(); } } }
  if (TH.clouds) { octx.fillStyle = TH.clouds; for (let i = 0; i < 7; i++) { const x = ((rnd(i + 60) * W * 1.6 + t * 12 - camera.position.x * 2) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3, y = y0 + (0.12 + 0.4 * rnd(i + 61)) * (hz - y0); for (let k = 0; k < 5; k++) { octx.beginPath(); octx.ellipse(x + k * 40, y + Math.sin(k * 2 + i) * 8, 70 + 20 * rnd(i + k), 16, 0, 0, 7); octx.fill(); } } }
  for (const L of TH.layers) { if (L[0] === 'ridge') { const [, z, col, amp, base, seed, jag] = L; ridge(z, col, amp, base, seed, jag); } else if (L[0] === 'fog') { const [, y, z, h, col, a] = L; fogBand(y, z, h, col, a); } else if (L[0] === 'ground') { paintGround(t, TH); } else { const [z, sp, kind, col, h0, h1, o] = L; layer(z, sp, kind, col, h0, h1, z * 13.7 + sp, o || {}); } }
  if (TH.embers) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < TH.embers; i++) { const p = (t * (0.15 + 0.2 * rnd(i + 5)) + rnd(i)) % 1; const x = ((rnd(i + 1) * W * 1.2 - camera.position.x * 25 + Math.sin(t + i) * 30) % W + W) % W, y = y0 + hh * (1 - p); octx.globalAlpha = 0.7 * Math.sin(Math.PI * p); octx.fillStyle = i % 3 ? '#ff9a3a' : '#ffd070'; octx.beginPath(); octx.arc(x, y, 2 + 2 * rnd(i + 3), 0, 7); octx.fill(); } octx.restore(); } }
function paintGround(t, TH) { const hz = G(camera.position.x, 0, -400).y; const gb = OFFY + HH * 1.5; const g = octx.createLinearGradient(0, hz, 0, gb); g.addColorStop(0, TH.ground[1]); g.addColorStop(1, TH.ground[0]); octx.fillStyle = g; octx.fillRect(0, hz, W, gb - hz);
  if (TH.path) { const [a, b] = xRange(0.9); const p1 = G(a, 0, 0.1), p2 = G(a, 0, 1.8); octx.fillStyle = TH.path; octx.fillRect(0, p1.y, W, p2.y - p1.y); octx.fillStyle = rgbaC('#000', 0.18); octx.fillRect(0, p1.y, W, 3); }
  // ground texture streaks
  octx.strokeStyle = rgbaC(TH.ground[0], 0.7); octx.lineWidth = 2; const [a, b] = xRange(0); for (let i = Math.floor(a / 1.3); i < b / 1.3; i++) { const z = -4 + 6.5 * rnd(i * 2.3), x = i * 1.3 + rnd(i) * 1.3; const q = G(x, 0, z); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = 0.5; octx.beginPath(); octx.moveTo(q.x - 0.3 * k, q.y); octx.lineTo(q.x + 0.3 * k, q.y); octx.stroke(); } octx.globalAlpha = 1; }
function paintFG(t, TH) { if (!TH.fg) return; const [kind, col, sp, h0, h1] = TH.fg; layer(3.2, sp, kind, col, h0, h1, 77, {}); }
// film look for a panel: dust specks, scratches, colour grade
function filmFX(t, y0, hh, grade) { const kn = Math.floor(t * 24); octx.save(); if (grade) { octx.globalCompositeOperation = 'soft-light'; octx.fillStyle = grade; octx.fillRect(0, y0, W, hh); octx.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < 14; i++) { const r = rnd(kn * 13 + i); if (r < 0.5) continue; octx.globalAlpha = 0.25 + 0.3 * rnd(kn + i * 7); octx.fillStyle = rnd(kn * 3 + i) > 0.5 ? '#000' : '#e8e0d0'; octx.beginPath(); octx.arc(rnd(kn * 5 + i) * W, y0 + rnd(kn * 7 + i) * hh, 1 + 2.5 * rnd(kn * 11 + i), 0, 7); octx.fill(); }
  if (rnd(kn * 0.37) > 0.8) { octx.globalAlpha = 0.18; octx.strokeStyle = '#e8e0d0'; octx.lineWidth = 1.5; const x = rnd(kn * 1.7) * W; octx.beginPath(); octx.moveTo(x, y0); octx.lineTo(x + 6, y0 + hh); octx.stroke(); } octx.restore(); }
// ---------- illustrated creature helpers: draw in metre space around a world anchor ----------
// art(x,y,z, d, fn): fn(A) with A.k px/m; inside fn use metre coords (y up), facing +x when d=1
function art(x, y, z, d, fn) { const q = G(x, y, z); if (q.z > 1) return null; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.scale(d * k, -k); const A = { k, lw: Math.max(2.4 / k, 0.045), d }; fn(A); octx.restore(); return A; }
// filled inked shape with volume shading; pathFn builds the path (no beginPath needed)
function inkShape(A, pathFn, col, o = {}) { octx.beginPath(); pathFn(); octx.fillStyle = col; octx.fill(); if (o.shade !== false) { octx.save(); octx.clip(); const [y0, y1] = o.sy || [-1, 1]; const g = octx.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, rgbaC('#fff8e8', o.hi ?? 0.18)); g.addColorStop(0.35, rgbaC('#fff8e8', 0)); g.addColorStop(0.55, rgbaC('#000', 0)); g.addColorStop(1, rgbaC(o.loCol || '#140a1a', o.lo ?? 0.45)); octx.fillStyle = g; octx.fillRect(-20, -20, 40, 40); if (o.inner) o.inner(); octx.restore(); }
  if (o.ink !== false) { octx.beginPath(); pathFn(); octx.strokeStyle = o.inkCol || INK; octx.lineWidth = A.lw * (o.lwk || 1); octx.lineJoin = 'round'; octx.lineCap = 'round'; octx.stroke(); } }
function inkLine(A, pts, w = 0.6, col = INK) { octx.beginPath(); octx.moveTo(...pts[0]); if (pts.length === 3) octx.quadraticCurveTo(...pts[1], ...pts[2]); else for (let i = 1; i < pts.length; i++) octx.lineTo(...pts[i]); octx.strokeStyle = col; octx.lineWidth = A.lw * w; octx.lineCap = 'round'; octx.stroke(); }
function glowAt(x, y, r, col, a = 1) { if (!(r > 1)) return; octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaC(col, a)); g.addColorStop(1, rgbaC(col, 0)); octx.fillStyle = g; octx.fillRect(x - r, y - r, 2 * r, 2 * r); octx.restore(); }
function pPumpkin(gx, gy, k, h, col, sd) { const r = h * k * 0.5, cy = gy - r * 0.85; glowAt(gx, cy, r * 3, '#ff8a20', 0.35 + 0.1 * Math.sin(T_ * 7 + sd));
  octx.fillStyle = '#e8701a'; octx.strokeStyle = '#1a0c06'; octx.lineWidth = Math.max(1.5, r * 0.08); for (const ox of [-0.45, 0.45, 0]) { octx.beginPath(); octx.ellipse(gx + ox * r, cy, r * (ox ? 0.6 : 0.65), r * 0.85, 0, 0, 7); octx.fill(); octx.stroke(); }
  octx.fillStyle = '#3a5a1a'; octx.fillRect(gx - r * 0.08, cy - r * 1.15, r * 0.16, r * 0.35); octx.fillStyle = '#ffe070'; octx.beginPath(); octx.moveTo(gx - r * 0.45, cy - r * 0.15); octx.lineTo(gx - r * 0.2, cy - r * 0.4); octx.lineTo(gx - r * 0.1, cy - r * 0.1); octx.fill(); octx.beginPath(); octx.moveTo(gx + r * 0.45, cy - r * 0.15); octx.lineTo(gx + r * 0.2, cy - r * 0.4); octx.lineTo(gx + r * 0.1, cy - r * 0.1); octx.fill();
  octx.beginPath(); octx.moveTo(gx - r * 0.5, cy + r * 0.2); for (let i = 0; i <= 6; i++) octx.lineTo(gx - r * 0.5 + i * r / 6, cy + r * (i % 2 ? 0.32 : 0.5)); octx.lineTo(gx + r * 0.5, cy + r * 0.2); octx.quadraticCurveTo(gx, cy + r * 0.7, gx - r * 0.5, cy + r * 0.2); octx.fill(); }
PAINTERS.pumpkin = pPumpkin;
// generic curve / ribbon helpers (metre space) and fire stream
const qpt = (a, b, c, n) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return r; };
const ribb = (pts, wf) => () => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; const w = (typeof wf === 'number' ? wf : wf(i / (n - 1))) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } octx.moveTo(...L[0]); for (const p of L) octx.lineTo(...p); for (const p of R.reverse()) octx.lineTo(...p); octx.closePath(); };
function fireStream(t, from, to, a, n = 28, r0 = 0.15, r1 = 1.0) { const q0 = G(...from), q1 = G(...to); if (q0.z > 1 || q1.z > 1) return; const k = kAt(q0); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const u = (t * 2.4 + i / n) % 1; const r = lerp(r0, r1, u) * k; const x = lerp(q0.x, q1.x, u) + Math.sin(t * 13 + i * 2.1) * r * 0.3 * u, y = lerp(q0.y, q1.y, u) + Math.cos(t * 11 + i) * r * 0.3 * u;
    const g = octx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,240,180,${0.8 * a})`); g.addColorStop(0.35, `rgba(255,150,40,${0.6 * a})`); g.addColorStop(1, 'rgba(255,40,10,0)'); octx.fillStyle = g; octx.fillRect(x - r, y - r, 2 * r, 2 * r); } octx.restore(); }
// ================= 3-PANEL MYTH LAYOUT (Stampede format): three windows, same beast, one survives =================
// scene defines: PANELS [{name, sub, col, glow, stamp, outT, ch, meters(t)}], PANEL_WORLD(P, t) -> cam, FINAL_WORLD(t) -> cam,
//                FINAL_CH, CAPS3 [[a,b,text,col]], FINAL_TEXT [[a,b,text,col,size,dy]], FINAL_PILL, FINAL_SUB
const HEAD_H = 300, PH = 500, GAP = 10; const panelY = i => HEAD_H + i * (PH + GAP);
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
  const m = Math.max(0, Math.round(P.meters(Math.min(t, P.outT))));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.85)', 6, 1, 'right', 'rgba(0,0,0,.9)');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out && P.stamp) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 150, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; const w = octx.measureText(P.stamp).width + 60; octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -36, w, 72, 10); octx.stroke();
    octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function ppill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) { if (alpha <= 0) return; const c = col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function renderPanel(i, P, t, offY, hh) {
  fx = []; fx2 = []; const cam = PANEL_WORLD(P, t);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.08 * pulse(t, P.outT, 0.3) + 0.012; const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  if (!window.BG2D) { bloom.strength = BLOOM; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh); }
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY; T_ = t; if (window.BG2D) BG2D(t, P);
  drawFx(t); if (window.TOON) TOON(t, 0, P); drawClipped(P.ch, t); if (window.TOON) TOON(t, 1, P); drawFx2(t); if (window.PANEL_POST) PANEL_POST(P, t, offY, hh);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function drawClipped(c, t) { if (!c.root.visible) return; if (c.clipY == null) { drawSticks([c], null, t); return; } c.root.updateMatrixWorld(true); const v = new THREE.Vector3(); c.pelvis.getWorldPosition(v); const e = scrW(v.x, c.clipY, v.z); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks([c], null, t); octx.restore(); }
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;
window.renderFrame = function (t) {
  frameBegin(t);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.outT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    const bu = prog(t, 30.8, 32.78) * (t < 32.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { ppill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      for (const [a, b, s, c] of CAPS3) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.9)'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  } else {
    fx = []; fx2 = []; const cam = FINAL_WORLD(t); render3D(cam, 0.06 * pulse(t, D2, 0.4) + 0.025 + SHAKE(t), BLOOM + 0.1); if (window.BG2D) BG2D(t, null);
    drawFx(t); if (window.TOON) TOON(t, 0, null); drawClipped(FINAL_CH, t); if (window.TOON) TOON(t, 1, null); drawFx2(t); if (window.POST) POST(t); vignette(0.5);
    if (!CLEAN) { const hy = TT ? 230 : 190; ppill(FINAL_PILL, hy, RED, prog(t, D2 + 0.1, D2 + 0.3) * (1 - prog(t, 38.6, 39.2)), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), FINAL_PILL.length * 34 + 120);
      text(FINAL_SUB, W / 2, hy + 95, 32, 800, 'rgba(255,255,255,.9)', 5, prog(t, D2 + 0.4, D2 + 0.7) * (1 - prog(t, 38.6, 39.2)), 'center', 'rgba(0,0,0,.9)');
      for (const [a, b, s, c, sz, dy] of FINAL_TEXT) text(s, W / 2, hy + (dy || 160), sz || 40, 900, c || '#fff', 4, prog(t, a, a + 0.3) * (1 - prog(t, b - 0.4, b)), 'center', c === RED ? REDA(.85) : 'rgba(0,0,0,.9)'); }
  }
  frameEnd(t, (t >= D2 ? 0.8 * pulse(t, D2, 0.3) : 0) + (window.FLASH ? FLASH(t) : 0));
};
// ================= HEADLESS HORSEMAN (painted 2D) — FROZEN / LOOKS BACK / STEADY. Only the bridge is safe. 40 s =================
BLOOM = 0.4; window.GRAINK = 0.12;
const V = 5.4, TFIN = 33, DEC = 0.7;
const mkTH = (sky, moonCol, mx, fogC, ridgeA, ridgeB, treeC, nearC, ground, path, fgC) => ({ sky, moon: { x: mx, y: 0.3, r: 0.13, col: moonCol }, stars: 50, clouds: 'rgba(10,16,24,.5)',
  layers: [['ridge', -160, ridgeA, 9, 0, 3, 1.2], ['fog', 1.2, -90, 3.5, fogC, 0.35], ['ridge', -70, ridgeB, 5, -1, 7, 1], [-36, 5, 'dead', treeC, 6, 10], ['fog', 0.5, -24, 2.5, fogC, 0.3], ['ground'], [-12, 3.2, 'grave', nearC, 0.7, 1.3, { dens: 0.55 }], [-9, 5.5, 'dead', nearC, 4, 7, { dens: 0.6 }], [-3.2, 3.6, 'pumpkin', null, 0.4, 0.6, { dens: 0.35 }], [-1.4, 1.5, 'grass', nearC, 0.4, 0.8, { dens: 0.6 }]],
  ground, path, fg: ['reeds', fgC, 2.4, 0.9, 1.6] });
const TH_F = mkTH(['#06101c', '#123048', '#3a6a7a'], '#e8f4f0', 0.75, '#7ab0c0', '#12283a', '#0c1c2a', '#0e2030', '#08121c', ['#060c12', '#1a3040'], '#1e2a30', '#03080c');
const TH_L = mkTH(['#0c0818', '#2a1a48', '#5a4a7a'], '#f0e8ff', 0.25, '#9a8ac8', '#1e163a', '#140e2a', '#18122c', '#0c0818', ['#08060e', '#221a38'], '#262036', '#050308');
const TH_S = mkTH(['#120608', '#3a1018', '#7a3a2a'], '#ffe0c0', 0.72, '#c07060', '#2a0e12', '#1c080c', '#200a0e', '#100406', ['#0a0404', '#2e1210'], '#301a16', '#060202');
const PANELS = [
  { name: 'FROZEN', sub: 'Fear locks his legs.', col: '#3aa8ff', glow: 'rgba(70,170,255,0.65)', x0: 0, stamp: 'CAUGHT', outT: 11.0, ts: 9.0, TH: TH_F, acc: null },
  { name: 'LOOKS BACK', sub: 'Keeps checking behind.', col: '#b46bff', glow: 'rgba(180,110,255,0.65)', x0: 500, stamp: 'CAUGHT', outT: 19.6, ts: 18.7, TH: TH_L, acc: null },
  { name: 'STEADY', sub: 'Eyes on the bridge.', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: 1000, stamp: '', outT: 99, ts: 99, TH: TH_S, acc: 'hero' },
];
const [FRZ, LKB, STD] = PANELS;
function RX(P, t) { if (P === LKB && t > 15.5) { const sl = Math.min(t, P.ts) - 15.5; let x = P.x0 + V * 15.5 + V * 0.82 * sl; if (t > P.ts) { const m = Math.min(t - P.ts, 0.4); x += V * 0.82 * (m - m * m / 0.8); } return x; }
  if (t < P.ts) return P.x0 + V * t; const r0 = P.x0 + V * P.ts; const m = Math.min(t - P.ts, DEC); return r0 + V * (m - m * m / (2 * DEC)); }
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.08); P.ch.seed = P.x0; P.meters = t => Math.round(RX(P, Math.min(t, P.outT)) - P.x0); });
const RZ = 0.9, HMZ = 0.1, HS = 1.25;
const XB = RX(STD, 33.0) + 2.2;   // bridge start (final)
let CUR = STD;
function BG2D(t, P) { CUR = P || STD; paintBG(t, CUR.TH); if (CUR === STD) drawBridge(t, false); }
// ---------- horseman state ----------
const HM = { x: 0, ph: 0, rear: 0, throwU: -1, swordU: -1, pk: null, burst: null, alpha: 1 };
function setHM(P, t) { const tx = RX(P, t); HM.x = tx - 5.8 + 0.4 * Math.sin(t * 0.6); HM.ph = t * 9.5; HM.rear = 0; HM.throwU = -1; HM.swordU = -1; HM.pk = null; HM.burst = null; HM.alpha = 1;
  const close = (a, b, gap) => { const u = ease(prog(t, a, b)); HM.x = lerp(HM.x, tx - gap, u); };
  if (P === FRZ) { close(9.4, 10.6, 3.6); const u = prog(t, 10.3, 10.6), f = prog(t, 10.6, 11.0); HM.throwU = t > 10.0 && t < 10.7 ? u : -1; if (f > 0 && f < 1) { const h = handW(); HM.pk = [lerp(h[0], RX(P, 11), f), lerp(h[1], 0.8, f) + 1.2 * Math.sin(Math.PI * f), lerp(HMZ, RZ, f)]; } if (t >= 11.0 && t < 12.6) HM.burst = [RX(P, 11), 0.5, RZ, t - 11.0]; }
  if (P === LKB) { close(18.6, 19.5, 1.9); HM.swordU = t > 19.0 && t < 20.0 ? prog(t, 19.25, 19.65) : -1; if (t > 19.6) HM.x = lerp(tx - 1.9, tx + 6, ease(prog(t, 19.6, 21.0))); }
  if (P === STD) { close(26.0, 30.0, 3.4); if (t >= 33.0) { HM.x = Math.min(tx - 3.0, XB - 2.4); HM.rear = win(t, 34.6, 37.4, 0.35); HM.throwU = t > 35.2 && t < 36.2 ? prog(t, 35.6, 35.9) : -1; const f = prog(t, 35.9, 36.3); if (f > 0 && f < 1) { const h = handW(); HM.pk = [lerp(h[0], XB + 0.3, f), lerp(h[1], 1.0, f) + 0.8 * Math.sin(Math.PI * f), lerp(HMZ, 1.6, f)]; } if (t >= 36.3 && t < 38) HM.burst = [XB + 0.3, 0.9, 1.6, t - 36.3]; HM.alpha = 1 - prog(t, 37.6, 38.8); if (t > HM.stopT) HM.ph = HM.stopT * 9.5; } } }
HM.stopT = 34.6;
const handW = () => [HM.x + 0.6 * HS, 3.0 * HS - 0.4];
// ---------- runners ----------
const FROZENP = t => ({ ...SHOCK, lean: -0.1 + 0.03 * Math.sin(t * 40), aL: [0.6, 0.3, 1.9 + 0.08 * Math.sin(t * 37), 0], aR: [0.6, 0.3, 1.9 + 0.08 * Math.sin(t * 41), 0] });
function placeRunner(P, t) { const c = P.ch; c.root.visible = true; c.grey = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.glowCol = P.glow; c.glowK = 0.45; c.acc = P.acc; c.prop = null; c.prop2 = null; c.alpha = 1; c.clipY = null; c.eyes = null;
  let x = RX(P, t), pose = runPose(x * Math.PI / 1.15, 1), y = 0.02, fw = [1, 0, 0]; const u = ease(prog(t, P.ts, P.ts + DEC)); c.grey = prog(t, P.outT - 0.1, P.outT + 0.4);
  if (P === FRZ) { if (t > P.ts) pose = mixPose(pose, FROZENP(t), u); say(c, 'I... CAN\'T... MOVE...', win(t, 9.4, 10.8, 0.1)); if (t > 11.0 && t < 12.8) fx.push(['flame', x, 0.2, RZ, 1.2, 1 - prog(t, 12, 12.8)]); }
  if (P === LKB) { if (t > 15.5 && t < P.ts) { pose = mixPose(runPose(x * Math.PI / 1.15, 0.8), LOOKB(t), 0.55 + 0.25 * Math.sin(t * 3)); fw = [1, 0, 0.25 * Math.sin(t * 3)]; } if (t >= P.ts) pose = mixPose(pose, COWER(t), ease(prog(t, P.ts, P.ts + 0.35)));
    say(c, 'IS HE CLOSE?!', win(t, 15.8, 16.9, 0.1)); say(c, 'HOW CLOSE?!', win(t, 17.3, 18.5, 0.1)); }
  if (P === STD) { say(c, 'EYES ON THE BRIDGE.', win(t, 24.6, 26.2, 0.12)); say(c, 'DON\'T LOOK BACK.', win(t, 29.4, 31.2, 0.12)); if (t >= 33 && x > XB - 0.2) y = 0.32; if (t > 35.2) { c.glowK = 0.85; c.glowCol = 'rgba(255,60,60,0.9)'; } }
  runAt(c, x, RZ, pose, fw, y); return x; }
function PANEL_WORLD(P, t) { PANELS.forEach(Q => Q.ch.root.visible = false); setHM(P, t); placeRunner(P, t); const cx = RX(P, Math.min(t, P.outT + 0.6)) - 2.2;
  return { cp: [cx, 1.9, 8.4], look: [cx, 1.95, 0], fov: 36 }; }
function PANEL_POST(P, t, y0, hh) { paintFG(t, P.TH); filmFX(t, y0, hh, 'rgba(120,180,220,.10)'); }
const FINAL_CH = STD.ch;
function FINAL_WORLD(t) { PANELS.forEach(Q => Q.ch.root.visible = false); setHM(STD, t); const x = placeRunner(STD, t);
  if (t < 35.0) return { cp: [x + 3.6, 1.3, 7.6], look: [x - 2.6, 2.2, 0], fov: 54 };
  const C0 = { cp: [x + 3.6, 1.3, 7.6], look: [x - 2.6, 2.2, 0], fov: 54 }, CB = { cp: [XB + 1.4, 1.6, 11.6], look: [XB - 2.0, 2.0, 0], fov: 54 };
  if (t < 36.6) return mixCam(C0, CB, ease(prog(t, 35.0, 35.7)));
  return mixCam(CB, { cp: [x - 1.0, 1.5, 8.6], look: [x - 1.5, 1.75, 0], fov: 54 }, ease(prog(t, 36.7, 37.1))); }
function POST(t) { paintFG(t, TH_S); filmFX(t, 0, H, 'rgba(200,120,120,.10)'); }
// ---------- bridge ----------
function drawBridge(t, front) { const [a, b] = xRange(0.9); if (b < XB - 2 || a > XB + 44) return; const zs = front ? [1.7] : [0.0];
  if (!front) { const w1 = G(XB - 0.4, 0, -1.6), w2 = G(XB + 40, 0, 3.0); const wl = Math.max(0, w1.x), wy = G(XB, 0, -1.4).y; octx.fillStyle = '#0c1a24'; octx.fillRect(wl, wy, W - wl, OFFY + HH - wy); octx.fillStyle = 'rgba(255,220,190,.12)'; for (let i = 0; i < 9; i++) { const yy = wy + 30 + i * 26, ww = 160 - i * 12; octx.fillRect(W * 0.62 - ww / 2 + Math.sin(T_ * 2 + i) * 10, yy, ww, 5); }
    const xa = Math.max(XB - 0.4, a - 1), xb = Math.min(XB + 40, b + 1); const d1 = G(xa, 0.32, 0.0), d2 = G(xb, 0.32, 0.0), d3 = G(xb, 0.32, 1.8), d4 = G(xa, 0.32, 1.8); octx.fillStyle = '#4a3020'; octx.beginPath(); octx.moveTo(d1.x, d1.y); octx.lineTo(d2.x, d2.y); octx.lineTo(d3.x, d3.y); octx.lineTo(d4.x, d4.y); octx.fill();
    octx.strokeStyle = '#2a180c'; octx.lineWidth = 2; for (let i = 0; i < 162; i++) { const x = XB - 0.4 + i * 0.25; if (x < a - 1 || x > b + 1) continue; const p = G(x, 0.32, 0), q = G(x, 0.32, 1.8); octx.beginPath(); octx.moveTo(p.x, p.y); octx.lineTo(q.x, q.y); octx.stroke(); } }
  for (const z of zs) { const k = kAt(G(XB, 1, z)); octx.strokeStyle = '#1a0e08'; octx.fillStyle = '#5a3a22'; for (let i = 0; i <= 25; i++) { const x = XB - 0.3 + i * 1.6; const p = G(x, 0.3, z), q = G(x, 1.35, z); octx.lineWidth = 0.16 * k; octx.beginPath(); octx.moveTo(p.x, p.y); octx.lineTo(q.x, q.y); octx.strokeStyle = '#1a0e08'; octx.stroke(); octx.lineWidth = 0.1 * k; octx.strokeStyle = '#6a4428'; octx.stroke(); }
    const r1 = G(XB - 0.3, 1.25, z), r2 = G(XB + 39.7, 1.25, z); octx.lineWidth = 0.14 * k; octx.strokeStyle = '#1a0e08'; octx.beginPath(); octx.moveTo(r1.x, r1.y); octx.lineTo(r2.x, r2.y); octx.stroke(); octx.lineWidth = 0.08 * k; octx.strokeStyle = '#7a5030'; octx.stroke(); }
  if (!front) { const s = G(XB - 1.2, 0, 0.0), k = kAt(s); octx.fillStyle = '#3a2a1a'; octx.fillRect(s.x - 0.05 * k, s.y - 1.6 * k, 0.1 * k, 1.6 * k); octx.fillStyle = '#6a5038'; octx.fillRect(s.x - 0.55 * k, s.y - 1.7 * k, 1.1 * k, 0.35 * k); octx.fillStyle = '#e8d8b0'; octx.font = `900 ${0.16 * k}px Inter`; octx.textAlign = 'center'; octx.fillText('BRIDGE', s.x, s.y - 1.47 * k); octx.textAlign = 'left'; } }
// ---------- illustrated horse + headless rider (metre space, facing +x, origin = ground under barrel) ----------
const qpH = (a, b, c, n) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return r; };
const ribH = (pts, wf) => () => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; const w = wf(i / (n - 1)) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } octx.moveTo(...L[0]); for (const p of L) octx.lineTo(...p); for (const p of R.reverse()) octx.lineTo(...p); octx.closePath(); };
const HB = '#1e2230', HB2 = '#131620', HL = '#5a6a8a', CO = '#241826', CA = '#140e16', CR2 = '#7a0e1a';
const inkH = (A, p, c, o = {}) => inkShape(A, p, c, { loCol: '#000008', lo: 0.5, hi: 0.12, lwk: 0.85, ...o });
function legH(A, root, front, ph, far) { const s = Math.sin(ph), c = Math.cos(ph); let t1, t2; if (HM.rear > 0 && front) { t1 = lerp(0.55 * s, 1.3, HM.rear); t2 = lerp(t1 - 0.9 * Math.max(0, c), t1 - 2.2, HM.rear); } else if (front) { t1 = 0.55 * s; t2 = t1 - 1.1 * Math.max(0, c); } else { t1 = 0.5 * s - 0.1; t2 = t1 + 0.35 + 0.8 * Math.max(0, c); if (HM.rear > 0) { t1 = lerp(t1, -0.4, HM.rear); t2 = lerp(t2, 0.1, HM.rear); } }
  const K = [root[0] + 0.52 * Math.sin(t1), root[1] - 0.52 * Math.cos(t1)], F = [K[0] + 0.55 * Math.sin(t2), K[1] - 0.55 * Math.cos(t2)]; const col = far ? HB2 : HB;
  inkH(A, ribH([root, K], u => lerp(front ? 0.3 : 0.4, 0.16, u)), col, { sy: [F[1], root[1]] }); inkH(A, ribH([K, F], u => lerp(0.15, 0.11, u)), col, { sy: [F[1], K[1]] });
  inkH(A, () => { octx.moveTo(F[0] - 0.09, F[1] + 0.02); octx.lineTo(F[0] + 0.1, F[1] + 0.02); octx.lineTo(F[0] + 0.13, F[1] - 0.12); octx.lineTo(F[0] - 0.1, F[1] - 0.12); octx.closePath(); }, '#0a0a0e', { shade: false }); return F; }
function horsemanArt(A, t) { octx.scale(HS, HS); A.lw /= HS; const ph = HM.ph, bob = 0.07 * Math.sin(2 * ph) * (1 - HM.rear);
  octx.translate(0, bob); if (HM.rear > 0) { octx.translate(-0.65, 1.0); octx.rotate(0.62 * HM.rear); octx.translate(0.65, -1.0); }
  // cape (behind everything)
  const cw = (i) => 0.25 * Math.sin(t * 6 - i * 0.9); inkH(A, () => { octx.moveTo(0.1, 2.35); const pts = [[-0.6, 2.4 + cw(1)], [-1.3, 2.25 + cw(2)], [-1.9, 1.95 + cw(3)], [-2.2, 1.55 + cw(4)]]; for (const p of pts) octx.lineTo(...p); octx.lineTo(-1.6, 1.35 + cw(3) * 0.7); octx.lineTo(-1.0, 1.4 + cw(2) * 0.5); octx.lineTo(-0.3, 1.6); octx.closePath(); }, CR2, { sy: [1.3, 2.4], lo: 0.4 });
  // tail
  for (let i = 0; i < 4; i++) inkH(A, ribH(qpH([-1.0, 1.45], [-1.5, 1.4 + 0.1 * Math.sin(t * 7 + i)], [-1.9 - 0.1 * i, 1.0 + 0.2 * Math.sin(t * 7 + i - 1) - 0.08 * i], 10), u => 0.14 * (1 - u) + 0.03), '#0e1016', { shade: false, lwk: 0.6 });
  // far legs
  legH(A, [0.62, 1.05], true, ph + 0.6, true); legH(A, [-0.62, 1.08], false, ph + 0.5, true);
  // body
  inkH(A, () => { octx.moveTo(0.95, 1.5); octx.bezierCurveTo(1.0, 0.95, 0.3, 0.85, -0.3, 0.95); octx.bezierCurveTo(-1.0, 0.92, -1.15, 1.25, -1.05, 1.5); octx.bezierCurveTo(-0.95, 1.75, -0.4, 1.68, 0.0, 1.62); octx.bezierCurveTo(0.4, 1.62, 0.8, 1.75, 0.95, 1.5); }, HB, { sy: [0.9, 1.75], inner: () => { inkLine(A, [[0.75, 1.0], [0.6, 1.3], [0.75, 1.55]], 0.5, '#3a4460'); inkLine(A, [[-0.55, 1.0], [-0.75, 1.3], [-0.6, 1.6]], 0.5, '#3a4460'); octx.strokeStyle = 'rgba(120,150,200,.35)'; octx.lineWidth = A.lw * 1.4; octx.beginPath(); octx.moveTo(-0.9, 1.6); octx.quadraticCurveTo(0, 1.72, 0.85, 1.62); octx.stroke(); } });
  // neck + head
  const N0 = [0.7, 1.45], N1 = [1.15, 2.05]; inkH(A, ribH(qpH(N0, [1.0, 1.75], N1, 10), u => 0.55 - 0.25 * u), HB, { sy: [1.3, 2.2] });
  inkH(A, () => { octx.moveTo(1.02, 2.2); octx.quadraticCurveTo(1.3, 2.3, 1.42, 2.0); octx.lineTo(1.62, 1.78); octx.quadraticCurveTo(1.66, 1.66, 1.55, 1.64); octx.lineTo(1.3, 1.75); octx.quadraticCurveTo(1.1, 1.85, 1.02, 2.0); octx.closePath(); }, HB, { sy: [1.62, 2.3], inner: () => inkLine(A, [[1.15, 1.95], [1.32, 1.86], [1.5, 1.72]], 0.4, '#3a4460') });
  inkH(A, () => { octx.moveTo(1.08, 2.18); octx.lineTo(1.04, 2.4); octx.lineTo(1.16, 2.22); octx.closePath(); }, HB, { shade: false });
  // glowing eye + nostril smoke
  octx.save(); octx.fillStyle = '#ff3a1a'; octx.shadowColor = '#ff2a10'; octx.shadowBlur = 0.15 * A.k * HS; octx.beginPath(); octx.ellipse(1.24, 2.04, 0.05, 0.035, -0.4, 0, 7); octx.fill(); octx.restore();
  octx.save(); octx.globalAlpha = 0.35; octx.fillStyle = '#c8d8e8'; for (let i = 0; i < 4; i++) { const p = (t * 1.5 + i / 4) % 1; octx.beginPath(); octx.arc(1.65 + p * 0.5, 1.68 - p * 0.1, 0.04 + p * 0.12, 0, 7); octx.fill(); } octx.restore();
  // mane (ghost fire)
  for (let i = 0; i < 7; i++) { const f = i / 6; const r = [lerp(1.12, 0.65, f), lerp(2.15, 1.62, f)]; inkH(A, ribH(qpH(r, [r[0] - 0.25, r[1] + 0.15 + 0.06 * Math.sin(t * 9 + i)], [r[0] - 0.55, r[1] + 0.05 + 0.12 * Math.sin(t * 9 + i + 1)], 8), u => 0.12 * (1 - u) + 0.01), i % 2 ? '#2a3a6a' : '#0e1220', { shade: false, lwk: 0.5 }); }
  // rider: far leg, torso, arms
  inkH(A, ribH([[0.0, 1.65], [0.32, 1.32], [0.26, 0.98]], () => 0.17), '#1a121c', { shade: false });
  inkH(A, () => { octx.moveTo(-0.22, 1.62); octx.lineTo(0.22, 1.62); octx.lineTo(0.3, 2.3); octx.lineTo(-0.05, 2.36); octx.closePath(); }, CO, { sy: [1.6, 2.36], inner: () => { for (let i = 0; i < 4; i++) { octx.fillStyle = '#c8a040'; octx.beginPath(); octx.arc(0.2, 1.75 + i * 0.14, 0.02, 0, 7); octx.fill(); } } });
  inkH(A, () => { octx.moveTo(-0.12, 2.3); octx.lineTo(-0.2, 2.55); octx.lineTo(0.08, 2.36); octx.lineTo(0.38, 2.52); octx.lineTo(0.3, 2.28); octx.closePath(); }, CA, { shade: false });
  // neck stump smoke
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const p = (t * 0.9 + i / 6) % 1; octx.globalAlpha = 0.35 * (1 - p); octx.fillStyle = '#7affc8'; octx.beginPath(); octx.arc(0.1 - p * 0.4 + 0.05 * Math.sin(t * 5 + i), 2.4 + p * 0.6, 0.05 + p * 0.1, 0, 7); octx.fill(); } octx.restore();
  // reins arm
  inkH(A, ribH([[0.15, 2.25], [0.45, 1.95], [0.78, 1.9]], () => 0.11), CO, { shade: false }); inkLine(A, [[0.78, 1.9], [1.1, 1.95], [1.4, 1.8]], 0.5, '#8a6a3a');
  // near leg with boot + stirrup
  inkH(A, ribH([[0.0, 1.62], [0.34, 1.3], [0.28, 0.95]], u => 0.2 - 0.05 * u), '#2a1e2c', { sy: [0.9, 1.6] }); inkH(A, () => octx.ellipse(0.33, 0.92, 0.16, 0.07, 0, 0, 7), '#0a0608', { shade: false });
  // throwing / sword arm
  let ea = 2.2, ha = 2.6; if (HM.throwU >= 0) { const u = HM.throwU; ea = lerp(2.9, 0.9, ease(u)); ha = lerp(3.2, 0.6, ease(u)); } if (HM.swordU >= 0) { const u = HM.swordU; ea = lerp(2.6, -0.2, ease(u)); ha = lerp(2.9, -0.6, ease(u)); }
  const S = [0.18, 2.28], E = [S[0] + 0.38 * Math.sin(ea), S[1] - 0.38 * Math.cos(ea)], Hn = [E[0] + 0.36 * Math.sin(ha), E[1] - 0.36 * Math.cos(ha)];
  if (HM.swordU >= 0) { const tip = [Hn[0] + 1.3 * Math.sin(ha), Hn[1] - 1.3 * Math.cos(ha)]; inkH(A, ribH([Hn, tip], u => 0.09 * (1 - u * 0.8)), '#c8d0dc', { shade: false }); if (HM.swordU > 0.1 && HM.swordU < 0.95) { octx.save(); octx.globalCompositeOperation = 'lighter'; octx.strokeStyle = 'rgba(200,230,255,.5)'; octx.lineWidth = 0.08; octx.beginPath(); octx.arc(S[0], S[1], 1.9, Math.PI / 2 - ha - 0.9, Math.PI / 2 - ha); octx.stroke(); octx.restore(); } }
  inkH(A, ribH([S, E, Hn], () => 0.12), CO, { shade: false });
  if (HM.throwU < 0 || HM.throwU < 0.98) { if (!HM.pk && HM.swordU < 0) jackO(A, Hn[0] + 0.04, Hn[1] + 0.2, 0.24, t); }
  legH(A, [0.6, 1.02], true, ph, false); legH(A, [-0.65, 1.05], false, ph - 0.1, false); }
function jackO(A, x, y, r, t) { octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, 'rgba(255,170,50,.55)'); g.addColorStop(1, 'rgba(255,90,20,0)'); octx.fillStyle = g; octx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); octx.restore();
  for (const ox of [-0.45, 0.45, 0]) inkH(A, () => octx.ellipse(x + ox * r, y, r * (ox ? 0.6 : 0.68), r * 0.85, 0, 0, 7), '#f07a1a', { sy: [y - r, y + r], hi: 0.25, lo: 0.3, loCol: '#5a1000' });
  octx.fillStyle = '#fff070'; octx.shadowColor = '#ffb020'; octx.shadowBlur = r * A.k * HS * 0.6; const fl = 0.85 + 0.15 * Math.sin(t * 20); for (const s of [-1, 1]) { octx.beginPath(); octx.moveTo(x + s * r * 0.45, y + r * 0.15); octx.lineTo(x + s * r * 0.15, y + r * 0.42 * fl); octx.lineTo(x + s * r * 0.1, y + r * 0.1); octx.fill(); }
  octx.beginPath(); octx.moveTo(x - r * 0.5, y - r * 0.15); for (let i = 0; i <= 6; i++) octx.lineTo(x - r * 0.5 + i * r / 6, y - r * (i % 2 ? 0.28 : 0.45) * fl); octx.lineTo(x + r * 0.5, y - r * 0.15); octx.quadraticCurveTo(x, y - r * 0.7, x - r * 0.5, y - r * 0.15); octx.fill(); octx.shadowBlur = 0; }
function drawProjectile(t) { if (HM.pk) { art(HM.pk[0], HM.pk[1], HM.pk[2], 1, A => { octx.scale(HS, HS); A.lw /= HS; octx.rotate(-t * 8); jackO(A, 0, 0, 0.26, t); }); }
  if (HM.burst) { const [x, y, z, tt] = HM.burst; const q = G(x, y, z); const k = kAt(q); const r = (0.5 + tt * 2.2) * k; octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, `rgba(255,230,150,${0.9 * Math.max(0, 1 - tt / 1.2)})`); g.addColorStop(0.4, `rgba(255,120,30,${0.6 * Math.max(0, 1 - tt / 1.4)})`); g.addColorStop(1, 'rgba(255,40,10,0)'); octx.fillStyle = g; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); octx.restore();
    octx.fillStyle = '#e8701a'; for (let i = 0; i < 10; i++) { const a = rnd(i + 3) * 6.28, v = 2 + 3 * rnd(i + 4); const p = G(x + Math.cos(a) * v * tt, y + 3 * tt - 6 * tt * tt + Math.sin(a) * 0.5, z); const kk = kAt(p); octx.fillRect(p.x - 0.06 * kk, p.y - 0.06 * kk, 0.12 * kk, 0.1 * kk); } } }
function runnerShadow(P) { const c = P.ch; if (!c.root.visible) return; const v = WPo(c.pelvis); const q = G(v.x, 0.02 + (v.y > 0.6 && CUR === STD && v.x > XB ? 0.3 : 0), v.z); const k = kAt(q); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.45 * k, 0.07 * k, 0, 0, 7); octx.fill(); }
function TOON(t, ph, P) { CUR = P || STD; if (ph === 0) { runnerShadow(CUR); if (HM.alpha > 0.01) { const sh = G(HM.x, 0.02, HMZ), k = kAt(sh); octx.fillStyle = 'rgba(0,0,0,.45)'; octx.beginPath(); octx.ellipse(sh.x, sh.y, 1.6 * k, 0.15 * k, 0, 0, 7); octx.fill(); octx.save(); octx.globalAlpha = HM.alpha; art(HM.x, 0, HMZ, 1, A => horsemanArt(A, t)); octx.restore(); } } else { if (CUR === STD) drawBridge(t, true); drawProjectile(t); } }
window.TOON = TOON; window.BG2D = BG2D;
SHAKE = t => 0.05 * pulse(t, 36.3, 0.25) + 0.02 * win(t, 34.6, 37.4, 0.2);
const CAPS3 = [[0.4, 4.75, 'SLEEPY HOLLOW. MIDNIGHT.', '#fff'], [5.1, 7.5, 'HE CAN\'T CROSS THE BRIDGE.', '#c8e8ff'], [7.6, 12.4, 'FROZEN FROZE...', '#8fcaff'], [12.6, 15.4, '...THE RIDER DIDN\'T.', '#8fcaff'],
  [15.6, 19.8, 'LOOKS BACK KEPT CHECKING.', '#d3a6ff'], [20.0, 23.3, 'EVERY GLANCE COST HIM.', '#d3a6ff'], [23.5, 27.6, 'STEADY ONLY SAW THE BRIDGE.', '#ffb0b8'], [27.8, 32.75, 'THE RIDER IS RIGHT BEHIND HIM...', '#ff2a3d']];
const FINAL_PILL = 'STEADY', FINAL_SUB = 'EYES ON THE BRIDGE.';
const FINAL_TEXT = [[33.4, 35.0, 'HE NEVER LOOKED BACK.', '#fff', 40, 160], [35.3, 39.2, 'EYES FORWARD. KEEP GOING.', RED, 52, 170]];
