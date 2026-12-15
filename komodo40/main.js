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
  bloom.strength = bl; composer.render(); HH = H; OFFY = 0; octx.drawImage(renderer.domElement, 0, 0, W, H); }
function drawChars(t) { const vis = ALL.filter(c => c.root.visible && c.alpha > 0.01); drawSticks(vis.filter(c => c.clipY == null), null, t);
  for (const c of vis.filter(c => c.clipY != null)) { c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(V3); const e = scrW(V3.x, c.clipY, V3.z); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks([c], null, t); octx.restore(); } }
function vignette(k = 0.55) { const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${k})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
function lowPoint(t, a, b) { if (t > a && t < b) { const bu = prog(t, b - 2.3, b); overlay('#000', 0.12 * prog(t, a, a + 1.5)); const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.45 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); } }
function topShade() { const tg = octx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 620); }
function frameEnd(t, flashes) { overlay('#fff', flashes); overlay('#000', Math.max(prog(t, 39.2, 40), t < 0.08 ? 1 - t / 0.08 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore(); }
function survivorsPill(t, hy, n, drops, finalLabel, tFinal, D2) { const lastDrop = drops.filter(x => x <= t).pop() || -9;
  if (t < D2) pill(`SURVIVORS: ${n}`, hy, n <= 1 ? RED : null, prog(t, 0.05, 0.3), 1 + 0.18 * pulse(t, lastDrop, 0.3) + 0.12 * pulse(t, 5, 0.3), 46);
  else pill(finalLabel, hy, RED, prog(t, tFinal, tFinal + 0.3), lerp(1.35, 1, easeOut(prog(t, tFinal, tFinal + 0.35))), 50); }
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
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
// ================= KOMODO ISLAND — 3 explorers, a volcanic island, giant monitor lizards. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const HILL = 42, SLP = 62, LAVA0 = 65, LAVA1 = 79, ST0 = 82, ST1 = 86, IN0 = 92, IN1 = 100.5, SHORE = 118.5;
const ROCKS = [[67.5, 1.6], [70, 2.0], [72.8, 1.5], [75.5, 1.9]];
const P1 = [[81.6, 0.6, 0.2], [85.4, 6.6, 0.5]], P2 = [[88.8, 0.6, 0.3], [86.9, 7.3, -0.5]];
const NETP = new THREE.Vector3(96, 8.2, 0), NETL = 5.6;
const ZIP0 = new THREE.Vector3(42.6, 8.7, 0), ZIP1 = new THREE.Vector3(64.2, 2.9, 0);
const BROCK = [30, -4.6, 3.3];
const ss = u => u * u * (3 - 2 * u);
function gY(x, z = 0) { let y;
  if (x < HILL) y = 6; else if (x < SLP) y = 6 - 5.4 * ss(prog(x, HILL, SLP)); else y = 0.6;
  if (x > LAVA0 && x < LAVA1) y = 0.4;
  if (x > ST0 && x < ST1) y = 0.6 - 1.8 * Math.sin(Math.PI * prog(x, ST0, ST1));
  if (x > IN0 && x < IN1) y = 0.6 - 2.2 * Math.pow(Math.sin(Math.PI * prog(x, IN0, IN1)), 0.6);
  if (x > 104) y = 0.6 - 0.9 * prog(x, 104, SHORE + 2) - (x > SHORE + 2 ? (x - SHORE - 2) * 0.12 : 0);
  return y; }
const WATER = x => (x > ST0 && x < ST1) ? -0.55 : 0;

// ---------- textures ----------
const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a2a6a'); gr.addColorStop(0.35, '#7a4a8a'); gr.addColorStop(0.62, '#f08a5a'); gr.addColorStop(0.82, '#ffc070'); gr.addColorStop(1, '#ffe0a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sandT = TX(512, 512, (g, w, h) => { g.fillStyle = '#d8b880'; g.fillRect(0, 0, w, h); speck(g, w, h, 60000, 0.25); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(150,110,60,.15)'; g.lineWidth = 3; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 10, w * 2 / 3, y - 10, w, y); g.stroke(); } }, [1, 1]);
const lizT = TX(512, 512, (g, w, h) => { g.fillStyle = '#4a4438'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 5; g.fillStyle = `rgba(${Math.random() < 0.35 ? '120,105,80' : '25,22,18'},${0.3 + Math.random() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, [2, 2]);
const netT = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#e8dcc0'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 32, 256); g.lineTo(i * 32 + 256, 0); g.stroke(); } g.fillStyle = '#c8b890'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
netT.wrapS = netT.wrapT = THREE.RepeatWrapping; netT.repeat.set(3, 5);

// ---------- terrain ----------
const groundM = std(0xffffff, 0.92, 0, { map: sandT, vertexColors: true, flatShading: true });
{ const xs = [], zs = []; for (let x = -40; x <= 140; x += 0.4) xs.push(x); for (let z = -40; z < -12; z += 3) zs.push(z); for (let z = -12; z <= 12; z += 0.5) zs.push(z); for (let z = 15; z <= 40; z += 3) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { let y = gY(x, z); const side = Math.abs(z) > 7 && x < SHORE - 4 ? Math.min(3, (Math.abs(z) - 7) * 0.25) : 0; if (x < HILL - 1 || (x > SLP && x < SHORE - 6)) y += side; if (x > HILL && x < SLP) y = Math.max(y, gY(x) + side);
    const n = (rnd(Math.floor(x * 3) * 7.1 + j * 3.3) - 0.5) * 0.12 + 0.08 * Math.sin(x * 0.9 + z * 0.6); pos.push(x, y + n, z); uv.push(x / 5, z / 5);
    let c = x > 104 ? [1.0, 0.95, 0.85] : x > LAVA0 && x < LAVA1 ? [0.12, 0.1, 0.1] : x < HILL ? [0.45, 0.6, 0.3] : x < SLP ? [0.42, 0.52, 0.3] : [0.62, 0.6, 0.45];
    if (x > IN0 && x < IN1 || x > ST0 && x < ST1) c = [0.5, 0.45, 0.35]; const k = 0.88 + 0.2 * rnd(i * 1.7 + j); col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, groundM); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
// water: sea, inlet, stream
const seaM = std(0x2a5a7a, 0.12, 0.35, { transparent: true, opacity: 0.92 });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), seaM); s.rotation.x = -Math.PI / 2; s.position.set(SHORE + 600, 0, 0); s.receiveShadow = true; scene.add(s);
  const i = new THREE.Mesh(new THREE.PlaneGeometry(IN1 - IN0, 80), seaM); i.rotation.x = -Math.PI / 2; i.position.set((IN0 + IN1) / 2, -0.05, 0); scene.add(i);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(ST1 - ST0, 80), std(0x4a7a8a, 0.1, 0.3)); st.rotation.x = -Math.PI / 2; st.position.set((ST0 + ST1) / 2, -0.55, 0); scene.add(st); }
const FOAM = []; for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.renderOrder = 3; scene.add(f); FOAM.push(f); }
// sun disc
{ const s = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0xffd890, fog: false })); s.position.set(900, 60, 30); s.lookAt(0, 30, 0); scene.add(s); }
// ---------- vegetation ----------
const trunkM = std(0x7a5a38, 0.9, 0, { flatShading: true }), frondM = [0x2f7a2a, 0x3a8a30, 0x2a6a24].map(c => std(c, 0.85, 0, { flatShading: true, side: THREE.DoubleSide }));
function palm(base, top, nfr = 8, s = 1) { const g = new THREE.Group(); scene.add(g); const B = new THREE.Vector3(...base), T = new THREE.Vector3(...top); const segs = 7;
  for (let i = 0; i < segs; i++) { const a = B.clone().lerp(T, i / segs), b = B.clone().lerp(T, (i + 1) / segs); const bow = new THREE.Vector3(0, 0, 0); a.y += 0; cylBetween(a.toArray(), b.toArray(), 0.24 * s - i * 0.012, 0.22 * s - i * 0.012, trunkM, 7, g); }
  for (let k = 0; k < nfr; k++) { const a = k / nfr * 6.28 + R(k + base[0]) * 0.4; const L = (2.6 + R(k + base[2]) * 0.8) * s; const fr = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, L, 4, 1), frondM[k % 3]); fr.scale.z = 0.15; fr.geometry.translate(0, L / 2, 0);
    fr.position.copy(T); fr.rotation.set(0, -a, 0); fr.rotateZ(-(1.15 + R(k) * 0.4)); fr.castShadow = true; g.add(fr); }
  for (let k = 0; k < 3; k++) at(new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 7, 5), std(0x5a4020, 0.6)), T.x + Math.cos(k * 2) * 0.25, T.y - 0.2, T.z + Math.sin(k * 2) * 0.25);
  return g; }
palm(...P1, 9, 1.1); palm(...P2, 9, 1.1);
palm([ZIP0.x + 0.4, 6, -0.6], [ZIP0.x + 0.2, 12.5, -0.4], 9, 1.2); palm([ZIP1.x + 0.5, 0.6, -0.5], [ZIP1.x + 0.8, 7.5, -0.6], 9, 1.1);
palm([NETP.x, gY(NETP.x - 0) - 0.3, -3.2], [NETP.x + 0.1, NETP.y + 1.6, -2.9], 8, 1.1); palm([NETP.x, -1.4, 3.2], [NETP.x - 0.1, NETP.y + 1.5, 2.9], 8, 1.1);
cylBetween([NETP.x, NETP.y, -3.0], [NETP.x, NETP.y, 3.0], 0.09, 0.09, trunkM, 6);
for (let i = 0; i < 60; i++) { const x = -30 + R(i + 100) * 150; const s_ = R(i + 101) < 0.5 ? -1 : 1; const z = s_ * (6 + R(i + 102) * 22); if (x > SHORE - 2 || (z > 0 && z < 11)) continue; const y = gY(x) + (Math.abs(z) > 7 ? Math.min(3, (Math.abs(z) - 7) * 0.25) : 0); const h = 6 + R(i + 103) * 5; palm([x, y - 0.2, z], [x + (R(i + 104) - 0.5) * 3, y + h, z + (R(i + 105) - 0.5) * 2], 7, 0.9 + R(i) * 0.4); }
{ const L = []; for (let i = 0; i < 220; i++) { const x = -30 + R(i + 200) * 145; const s_ = R(i + 201) < 0.5 ? -1 : 1; const z = s_ * (3.2 + R(i + 202) * 14); if (x > 104 || (x > LAVA0 && x < LAVA1) || (z > 2.5 && z < 10.5 && x > 40)) continue; if (x > HILL - 3 && x < HILL + 1 && Math.abs(z) < 4) continue; const y = gY(x) + (Math.abs(z) > 7 ? Math.min(3, (Math.abs(z) - 7) * 0.25) : 0); L.push([x, y + 0.3, z, R(i) * 3, 0, 0, 0.7 + R(i + 203) * 1.1, 0.8]); }
  instance(new THREE.IcosahedronGeometry(1, 0), std(0x3a7a2e, 0.85, 0, { flatShading: true }), L, true); }
// roots across the path
{ const rm = std(0x5a4028, 0.9, 0, { flatShading: true }); for (const [x, z0, z1, h] of [[11, -2.5, 2, 0.35], [14.5, -3, 1, 0.3], [17.9, -2.4, 0.5, 0.4], [21, -1, 3, 0.3], [24, -3, 2.5, 0.35]]) { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(new THREE.Vector3(x + 0.3 * Math.sin(u * 5), 6 + h * Math.sin(Math.PI * u) - 0.05, lerp(z0, z1, u))); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.09, 6), rm); m.castShadow = true; scene.add(m); } }
// B's rock (no exit) + volcanic rocks
const basM = std(0x2a2624, 0.85, 0, { flatShading: true }); const rockGeo = new THREE.DodecahedronGeometry(1, 0);
{ const m = at(new THREE.Mesh(rockGeo, std(0x6a6058, 0.9, 0, { flatShading: true })), BROCK[0], 6 + BROCK[2] * 0.5 - 0.3, BROCK[1]); m.scale.set(1.8, BROCK[2] * 0.6, 1.6); }
for (const [x, h] of ROCKS) { const m = at(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, h + 0.4, 7), basM), x, 0.4 + (h - 0.4) / 2 - 0.2, 0); m.rotation.y = x; const c = at(new THREE.Mesh(rockGeo, basM), x, h - 0.05, 0); c.scale.set(0.85, 0.25, 0.8); }
{ const L = []; for (let i = 0; i < 50; i++) { const x = LAVA0 + R(i + 600) * (LAVA1 - LAVA0); const z = (R(i + 601) - 0.5) * 20; if (Math.abs(z) < 1.4 || (z > 2.5 && z < 10)) continue; L.push([x, 0.5, z, R(i) * 3, R(i + 2), 0, 0.5 + R(i + 602) * 1.4, 0.8 + R(i + 603)]); } instance(rockGeo, basM, L, true); }
{ const lm = new THREE.MeshBasicMaterial({ color: 0xff5a1a }); for (let i = 0; i < 26; i++) { const x = LAVA0 + 0.5 + R(i + 700) * (LAVA1 - LAVA0 - 1); const z = (R(i + 701) - 0.5) * 16; if (Math.abs(z) < 0.9) continue; const m = at(new THREE.Mesh(new THREE.PlaneGeometry(1.6 + R(i + 702) * 2.5, 0.12 + R(i + 703) * 0.2), lm), x, 0.415, z, false); m.rotation.set(-Math.PI / 2, 0, R(i + 704) * 3.14); } }
const VENTS = [[69, 1.6], [71.4, -1.8], [74.2, 1.3], [77, -1.5]];
for (const [x, z] of VENTS) { const l = new THREE.PointLight(0xff5020, 6, 5, 1.5); l.position.set(x, 0.7, z); scene.add(l); at(new THREE.Mesh(new THREE.CircleGeometry(0.4, 10), new THREE.MeshBasicMaterial({ color: 0xff6020 })), x, 0.42, z, false).rotation.x = -Math.PI / 2; }
// zip rope
const ZROPE = new THREE.Mesh(new THREE.BufferGeometry(), std(0x9a8058, 0.9)); ZROPE.castShadow = true; scene.add(ZROPE);
function setZip(p, load) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; const q = ZIP0.clone().lerp(ZIP1, u); q.y -= 0.6 * Math.sin(Math.PI * u); if (p) { const d = Math.abs(q.x - p.x); q.y -= load * Math.exp(-d * d / 30) * Math.sin(Math.PI * u) * 1.4; } pts.push(q); } ZROPE.geometry.dispose(); ZROPE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.04, 5); }
const zipY = (x, p, load) => { const u = prog(x, ZIP0.x, ZIP1.x); let y = lerp(ZIP0.y, ZIP1.y, u) - 0.6 * Math.sin(Math.PI * u); const d = Math.abs(x - p); return y - load * Math.exp(-d * d / 30) * Math.sin(Math.PI * u) * 1.4; };
// net
const NETG = new THREE.Group(); NETG.position.copy(NETP); scene.add(NETG);
const NETM = new THREE.Mesh(new THREE.PlaneGeometry(1.9, NETL, 6, 10), new THREE.MeshStandardMaterial({ map: netT, alphaMap: null, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 })); NETM.position.y = -NETL / 2; NETM.castShadow = true; NETG.add(NETM);
for (let k = 0; k < 6; k++) { const f = at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), std(0xd0a020, 0.5)), -0.8 + k * 0.32, -NETL + 0.1, 0, true); NETG.add(f); }
// boat
const BOAT = new THREE.Group(); scene.add(BOAT); const SAIL = new THREE.Group(); const OAR = new THREE.Group();
{ const wm = std(0x8a5a30, 0.8, 0, { flatShading: true }), wd = std(0x6a4020, 0.85, 0, { flatShading: true }), wh = std(0xe8e0d0, 0.7, 0, { flatShading: true });
  const bot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 1.0), wd); bot.position.y = 0.12; BOAT.add(bot);
  for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.6, 0.08), wm); sd.position.set(0, 0.42, s * 0.62); sd.rotation.x = s * 0.3; sd.castShadow = true; BOAT.add(sd); const st = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.14), wh); st.position.set(0, 0.74, s * 0.72); BOAT.add(st); }
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.3, 4), wm); bow.rotation.set(0, 0, -Math.PI / 2); bow.rotation.x = Math.PI / 4; bow.position.set(2.3, 0.45, 0); bow.scale.set(1, 1, 0.55); bow.castShadow = true; BOAT.add(bow);
  const sternB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.3), wm); sternB.position.set(-1.78, 0.45, 0); BOAT.add(sternB);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 1.2), wh); seat.position.set(0.2, 0.5, 0); BOAT.add(seat);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.2, 6), wd); mast.position.set(0.9, 2.2, 0); BOAT.add(mast);
  SAIL.position.set(0.9, 0.5, 0); BOAT.add(SAIL); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.2, 0, 0, 3.8, 0, -2.2, 0.2, 0], 3)); sg.computeVertexNormals(); const sm = new THREE.Mesh(sg, std(0xf0e0c0, 0.8, 0, { side: THREE.DoubleSide, emissive: 0x402010, emissiveIntensity: 0.3 })); sm.castShadow = true; SAIL.add(sm);
  scene.add(OAR); cylBetween([0, -1.6, 0], [0, 1.6, 0], 0.035, 0.035, wd, 6, OAR); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.22), wd); bl.position.y = -1.7; OAR.add(bl); }

// ================= MONITOR LIZARDS =================
const lizM = std(0xffffff, 0.75, 0.05, { map: lizT, flatShading: true }), bellyM = std(0x8a7a60, 0.8, 0, { flatShading: true }), clawK = std(0x1a1612, 0.4), tongueM = std(0xe8c040, 0.5);
function makeLizard(s = 1) { const root = new THREE.Group(); scene.add(root); const segs = [];
  const SEG = [[0.55, 0.22, 0.24], [0.5, 0.24, 0.3], [0.6, 0.3, 0.42], [0.7, 0.33, 0.48], [0.7, 0.32, 0.46], [0.6, 0.26, 0.36], [0.6, 0.2, 0.26], [0.6, 0.15, 0.18], [0.6, 0.11, 0.12], [0.6, 0.07, 0.07]];
  for (let i = 0; i < SEG.length; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lizM); m.scale.set(SEG[i][0] * s * 0.75, SEG[i][1] * s, SEG[i][2] * s); m.castShadow = true; scene.add(m); segs.push(m); }
  const head = new THREE.Group(); scene.add(head); const hm = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lizM); hm.scale.set(0.42 * s, 0.17 * s, 0.2 * s); hm.position.x = 0.25 * s; head.add(hm); hm.castShadow = true;
  const jaw = new THREE.Group(); head.add(jaw); const jm = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), bellyM); jm.scale.set(0.38 * s, 0.08 * s, 0.18 * s); jm.position.set(0.25 * s, -0.08 * s, 0); jaw.add(jm);
  for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 6, 4), std(0xd0a020, 0.3, 0, { emissive: 0x604000, emissiveIntensity: 0.5 })); e.position.set(0.2 * s, 0.09 * s, z * 0.13 * s); head.add(e); }
  const tongue = new THREE.Group(); tongue.position.set(0.62 * s, -0.03 * s, 0); head.add(tongue); const tb_ = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.4 * s, 4), tongueM); tb_.rotation.z = -Math.PI / 2; tb_.position.x = 0.2 * s; tongue.add(tb_);
  for (const z of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.16 * s, 4), tongueM); f.rotation.z = -Math.PI / 2; f.rotation.y = z * 0.35; f.position.set(0.45 * s, 0, z * 0.03); tongue.add(f); }
  const seg = (r0, r1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 6), lizM); m.castShadow = true; scene.add(m); return m; };
  const legs = []; for (const [i, node] of [[0, 2], [1, 4]]) for (const z of [-1, 1]) { const foot = new THREE.Group(); scene.add(foot); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, 0.22 * s, 4), clawK); c.rotation.z = -Math.PI / 2; c.position.set(0.12 * s, -0.02, (k - 1.5) * 0.06 * s); c.rotation.y = (k - 1.5) * 0.25; foot.add(c); } const pad = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), lizM); pad.scale.set(0.13 * s, 0.05 * s, 0.12 * s); foot.add(pad);
    legs.push({ i, z, node, up: seg(0.12 * s, 0.1 * s), lo: seg(0.09 * s, 0.07 * s), foot, kn: (() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 * s, 0), lizM); scene.add(m); return m; })() }); }
  return { root, segs, head, jaw, tongue, legs, s }; }
const LZ = [makeLizard(1.35), makeLizard(1.2), makeLizard(1.15)];
const LK = [
  [[0, -15, 0], [3.8, -12, 0.5], [4.4, -8, 0.3], [5.1, -7.5, 0], [8, 8, 0.6], [11, 26, -0.5], [12.6, 40.5, 0.4], [13.3, 41.2, 0.4], [16.5, 60, 0.5], [19, 74, 1.5], [21, 84, 1.2], [23.2, 92, 1.5], [25, 100.5, 1.0], [27, 104, 1.0], [30, 108, 1.2], [32.7, 111.0, 0.6], [33.3, 113.3, 0.3], [34.2, 116.6, 0.1], [40.5, 117.0, 0.2]],
  [[0, -15, -2.4], [4.4, -9, -2], [5.1, -8.5, -2], [8.6, 15.0, -1.6], [9.3, 16.6, -1.4], [11.5, 16.8, -1.3], [15, 40, 0.5], [18.5, 60, -1.5], [22, 76, -1.6], [25, 92, -2], [27.5, 101, -2.2], [30, 106, -2.5], [32.7, 109.5, -2.8], [34.2, 116.2, -2.4], [40.5, 116.5, -2.6]],
  [[0, -15, 2.4], [4.4, -9.5, 2.5], [5.1, -9, 2.5], [10.3, 26.8, -2.2], [11.3, 28.6, -2.6], [12.6, 31.5, -2.2], [14.0, 32.0, -4.4], [15.4, 30.2, -6.6], [17.0, 28.2, -5.0], [18.5, 28.7, -2.8], [20, 31.6, -2.6], [40.5, 31.6, -2.6]]];
const LZB = LK.map(K => { const X = smoothTable(t => kf(K, t, 1), 14), Z = smoothTable(t => kf(K, t, 2), 14); const RY = smoothTable(t => { const dx = kf(K, t + 0.15, 1) - kf(K, t - 0.15, 1), dz = kf(K, t + 0.15, 2) - kf(K, t - 0.15, 2); return Math.hypot(dx, dz) < 0.05 ? NaN : Math.atan2(-dz, dx); }, 1);
  // unwrap + fill NaNs, then smooth
  let last = 0; for (let i = 0; i < RY.length; i++) { if (isNaN(RY[i])) RY[i] = last; else { while (RY[i] - last > Math.PI) RY[i] -= 2 * Math.PI; while (RY[i] - last < -Math.PI) RY[i] += 2 * Math.PI; last = RY[i]; } }
  const RYs = smoothTable(t => tb(RY, t), 20); return t => ({ x: tb(X, t), z: tb(Z, t), ry: tb(RYs, t) }); });
const LGS = LZ.map((L, k) => makeGait(LZB[k], L.legs.map(lg => ({ ox: lg.i === 0 ? 0.55 * L.s : -0.75 * L.s, oz: lg.z * 0.62 * L.s, ph: lg.i === 0 ? (lg.z > 0 ? 0 : 0.5) : (lg.z > 0 ? 0.5 : 0) })), 1.1 * L.s, 0.42));
const lGround = (x, z) => { const y = gY(x, z); const w = (x > IN0 && x < IN1) || x > SHORE ? -0.35 : x > ST0 && x < ST1 ? -0.8 : -99; return Math.max(y, w); };
function poseLizard(k, t) { const L = LZ[k], s = L.s; const b = LZB[k](t); const G = LGS[k]; const spd = tb(G.SP, t); const dd = tb(G.D, t);
  const und = 0.12 * s * clamp(spd / 3) + 0.03 * s; const ph = dd / (1.1 * s) * Math.PI * 2;
  const c = Math.cos(b.ry), sn = Math.sin(b.ry); const fwd = new THREE.Vector3(c, 0, -sn), side = new THREE.Vector3(sn, 0, c);
  const hiss = k === 0 ? Math.max(win(t, 4.3, 5.1, 0.15), win(t, 12.5, 13.3, 0.15), win(t, 34.4, 36.5, 0.3), win(t, 31.0, 31.8, 0.15)) : k === 1 ? Math.max(win(t, 9.3, 10.5, 0.2), win(t, 34.6, 36.6, 0.3)) : win(t, 11.4, 12.4, 0.2);
  const lift = 0.45 * s + 0.4 * s * hiss;
  const node = i => { const d = (2 - i) * 0.55 * s; const wz = und * Math.sin(ph - i * 0.75) * (0.4 + i * 0.12); const p = new THREE.Vector3(b.x, 0, b.z).addScaledVector(fwd, d).addScaledVector(side, wz); const g = lGround(p.x, p.z); p.y = g + Math.max(0.08 * s, lift * (1 - Math.max(0, i - 4) * 0.22)) + (i < 2 ? 0.15 * s * hiss : 0); return p; };
  const N = []; for (let i = 0; i <= 10; i++) N.push(node(i));
  for (let i = 0; i < 10; i++) { const m = L.segs[i]; m.position.copy(N[i]).lerp(N[i + 1], 0.5); const d = N[i].clone().sub(N[i + 1]); m.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z))); m.rotation.order = 'YZX'; }
  const hd = N[0].clone().sub(N[1]).normalize(); L.head.position.copy(N[0]).addScaledVector(hd, 0.12 * s); L.head.rotation.order = 'YZX'; L.head.rotation.set(0, Math.atan2(-hd.z, hd.x) + 0.15 * Math.sin(t * 2.3 + k), 0.12 * hiss + Math.atan2(hd.y, Math.hypot(hd.x, hd.z)));
  L.jaw.rotation.z = -0.5 * hiss * (0.7 + 0.3 * Math.sin(t * 20));
  const tf = (t * 1.3 + k * 0.37) % 1; const out = tf < 0.18 ? Math.sin(Math.PI * tf / 0.18) : 0; L.tongue.scale.x = 0.05 + out * 1.1 + hiss * 0.6; L.tongue.rotation.y = 0.2 * Math.sin(t * 40);
  L.legs.forEach((lg, j) => { const hip = N[lg.node].clone().addScaledVector(side, lg.z * 0.25 * s); hip.y -= 0.05 * s; const f = G.foot(t, j); const ft = new THREE.Vector3(f.x, lGround(f.x, f.z) + 0.04 + 0.25 * s * f.lift, f.z);
    if (lGround(f.x, f.z) < gY(f.x, f.z) + 0.01 && ((f.x > IN0 && f.x < IN1) || f.x > SHORE || (f.x > ST0 && f.x < ST1))) { ft.y = hip.y - 0.25 * s + 0.2 * Math.sin(t * 9 + j * 1.6); ft.addScaledVector(fwd, 0.3 * Math.sin(t * 9 + j * 1.6)); }
    const kn = new THREE.Vector3(); const pole = side.clone().multiplyScalar(lg.z).add(new THREE.Vector3(0, 0.8, 0)); const e = ik2(hip, ft, 0.42 * s, 0.42 * s, pole, kn); place(lg.up, hip, kn); place(lg.lo, kn, e); lg.kn.position.copy(kn); lg.foot.position.copy(e); lg.foot.rotation.set(0, b.ry + lg.z * 0.4, 0); });
  return b; }

// ---------- lights ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0xf0b080, 0.006);
const hemi = new THREE.HemisphereLight(0xffd8b0, 0x5a6a40, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffc080, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 1.0;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'hat', tag: 'TRIPPED', bulk: 0.1 }, { acc: 'glasses', tag: 'NO EXIT', bulk: 0.06 }]);

// ---------- timeline ----------
const V = 6.0, X0 = -1 + 1.1 * 3.2;
const walkX = t => -1 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TZ = [11.75, 12.05, 14.6, 14.9];                // leap, hook, release, land
const zipX = t => lerp(42.9, 62.6, Math.pow(prog(t, TZ[1], TZ[2]), 1.25));
const JP = [[15.3, 65.6, 0.6], [15.85, 67.5, 1.6], [16.4, 70, 2.0], [16.95, 72.8, 1.5], [17.5, 75.5, 1.9], [18.05, 78.5, 0.6]];
const TPL = [18.6, 19.3, 19.85, 20.05, 20.45];        // run up palm1, kick, hit palm2, push, land
const TNT = [20.9, 21.2, 22.55, 23.05];               // leap to net, grab, release, land
const netA = t => t < TNT[1] ? -0.55 * prog(t, 20.6, TNT[1]) : t < TNT[2] ? lerp(-0.55, 0.68, ease(prog(t, TNT[1], TNT[2] + 0.1))) : 0.68 * Math.cos((t - TNT[2]) * 2.2) * Math.exp(-(t - TNT[2]) * 0.6);
const netPt = (d, a) => new THREE.Vector3(NETP.x + Math.sin(a) * d, NETP.y - Math.cos(a) * d, 0);
const TBT = [25.0, 32.9, 33.05, 33.45, 33.9, 34.7];   // reach boat, frees, leap, land, oar, pushed off
const boatX = t => t < 25.4 ? 115.4 : t < 32.9 ? 115.4 + 0.5 * prog(t, 25.4, 32.9) + 0.08 * Math.sin(t * 9) * (t < 32.7 ? 1 : 0) * 0 + RAMP(t) : t < 33.5 ? 115.9 + 2.3 * ease(prog(t, 32.9, 33.5)) + RAMP(32.9) : 118.2 + RAMP(32.9) + 1.6 * (t - 33.5) + 0.32 * Math.pow(t - 33.5, 2);
const PUSHES = [26.2, 27.4, 28.5, 29.7, 30.7, 31.6, 32.4];
const RAMP = t => PUSHES.reduce((s, p) => s + 0.07 * easeOut(prog(t, p, p + 0.25)), 0);
const boatY = (t, x) => { const sand = gY(x - 1.2) - 0.05; const fl = 0.02 * Math.sin(t * 1.8) - 0.12; return t < 33.3 ? Math.max(sand, fl) : lerp(Math.max(sand, fl), fl, prog(t, 33.3, 33.6)); };
function survivors(t) { return 3 - (t > 9.0) - (t > 11.6); }

const SHOVE = (t, k) => ({ lean: 0.85 + 0.1 * k, head: -0.1, L: [0.9 + 0.15 * k, -0.6, 0.18], R: [-0.35, -0.2, 0.18], aL: [1.45, 0.25, 0.4 - 0.3 * k, 0], aR: [1.45, 0.25, 0.4 - 0.3 * k, 0] });
const HOOK = t => ({ lean: 0.05, head: -0.2, L: [0.5 + 0.2 * Math.sin(t * 3), -0.6, 0.12], R: [0.2, -0.3, 0.12], aL: [0.2, 2.8, 0.25, 0], aR: [0.2, 2.8, 0.25, 0] });
const POLE = u => ({ lean: 0.45, head: -0.15, L: [0.5, -0.4, 0.2], R: [-0.3, -0.1, 0.2], aL: [lerp(1.6, 0.6, u), 0.3, 0.5, 0], aR: [lerp(1.2, 0.3, u), 0.3, 0.3, 0] });

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t);
  LZ.forEach((L, k) => poseLizard(k, t));
  // zip rope
  { hero.root.updateMatrixWorld(true); const onZ = t > TZ[1] && t < TZ[2] + 0.1; hero.arms.L.hand.getWorldPosition(V4); setZip(onZ ? V4 : null, onZ ? 1 : 0); }
  // net swing
  NETG.rotation.z = netA(t);
  // boat + oar + sail
  { const x = boatX(t); BOAT.position.set(x, boatY(t, x), 0); BOAT.rotation.set(0.03 * Math.sin(t * 1.5) * (t > 33.3 ? 1 : 0), 0, t < 33.3 ? -0.04 : 0.02 * Math.sin(t * 1.1));
    SAIL.scale.set(1, 0.05 + 0.95 * ease(prog(t, 35.0, 36.0)), 1); SAIL.rotation.y = 0.3 * prog(t, 35, 36.2);
    if (t < TBT[4]) { OAR.position.set(x - 0.2, BOAT.position.y + 0.6, 0.3); OAR.rotation.set(Math.PI / 2, 0, 0.1); } else { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V3); hero.arms.R.hand.getWorldPosition(V4); const m = V3.clone().add(V4).multiplyScalar(0.5); OAR.position.copy(m); const u = prog(t, TBT[4], TBT[5]); OAR.rotation.set(0.5, 0, t < TBT[5] + 0.3 ? -0.5 - 0.3 * u : -0.2 + 0.5 * Math.sin(t * 2.2)); } }
  FOAM.forEach((f, k) => { const p = ((t * 0.18 + k / 3) % 1); f.position.set(SHORE + 2 - p * 4, 0.02, 0); f.material.opacity = 0.55 * Math.sin(Math.PI * p); f.scale.x = 1 + p; });
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam; const bxx = boatX(t);
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5.5, 7.6, 3.6], look: [x - 1.2, 6.9, 0.2], fov: 56 }; }
  else if (t < 4.0) { const x = walkX(t); cam = { cp: [x + 2.8, 6.9, 2.4], look: [-6, 7.0, 0.5], fov: 58 }; }
  else if (t < D1) cam = { cp: [-2, 6.7, 3.8], look: [-7.5, 6.6, 0.5], fov: 60 };
  else if (t < 7.6) cam = { cp: [hx + 6, 7.8, 3.2], look: [hx - 4, 6.9, 0.2], fov: 58 };
  else if (t < 9.6) cam = { cp: [19.6, 7.7, 5.0], look: [18.4, 6.6, -0.8], fov: 58 };
  else if (t < 11.6) cam = { cp: [34.5, 8.8, 3.5], look: [29.5, 8.0, -3.6], fov: 58 };
  else if (t < 12.3) cam = { cp: [hx + 4, 8.8, 3.6], look: [hx - 1.5, 8.2, 0], fov: 58 };
  else if (t < TZ[2]) cam = { cp: [hx - 1.0, hy + 3.2, 9.0], look: [hx + 1.2, hy - 0.2, 0], fov: 60 };
  else if (t < 18.1) cam = { cp: [hx - 0.6, 6.0, 8.0], look: [hx + 0.9, 1.6, 0], fov: 60 };
  else if (t < TPL[4]) cam = { cp: [hx + 0.5, 3.8, 9.0], look: [hx + 1.0, 3.4, 0], fov: 60 };
  else if (t < TNT[3]) cam = { cp: [hx * 0.7 + 96 * 0.3, 3.2, 10.5], look: [hx * 0.7 + 96 * 0.3, 4.0, 0], fov: 62 };
  else if (t < TBT[0]) cam = { cp: [hx + 4.5, 1.8, 4.5], look: [hx - 1, 1.2, 0], fov: 58 };
  else if (t < 28.4) cam = { cp: [bxx + 3.8, 1.3, 3.8], look: [bxx - 1.5, 0.8, 0], fov: 58 };
  else if (t < 30.8) cam = { cp: [bxx + 1.8, 1.0, 2.6], look: [104, 1.0, -0.2], fov: 60 };
  else if (t < 32.78) cam = { cp: [bxx + 4.5, 1.6, -3.2], look: [bxx - 3.5, 0.7, 0.5], fov: 58 };
  else if (t < 34.8) cam = { cp: [bxx - 4.5, 1.6, 4.4], look: [bxx, 0.8, 0], fov: 60 };
  else if (t < 36.8) cam = { cp: [bxx - 6.0, 1.2, 3.4], look: [bxx + 3.0, 1.6, 0.4], fov: 58 };
  else cam = { cp: [113.5, 1.5, 2.6], look: [bxx + 4, 1.4, 0.4], fov: 56 };
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 30, cam.look[1] + 14, cam.look[2] + 12);
  return cam;
}

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.5, 3.9)); runAt(hero, x, z0, t > 4.4 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.4, 4.55)) : breathe(LOOKBACK, t), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TZ[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); let p = runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)); let y = gY(x); for (const rx of [11, 14.5, 17.9, 21, 24]) { const u = prog(x, rx - 0.9, rx + 0.9); if (u > 0 && u < 1) { y += 0.55 * Math.sin(Math.PI * u); p = mixPose(p, JUMP, Math.sin(Math.PI * u) * 0.6); } } runAt(hero, x, z0, p, [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)], y); return; }
  if (t < TZ[1]) { const u = prog(t, TZ[0], TZ[1]); const x = lerp(runX(TZ[0]), 42.9, u); runAt(hero, x, 0, mixPose(JUMP, HOOK(t), u), [1, 0, 0], arcY(u, 0, 1, 6, zipY(42.9, 42.9, 1) - 1.5, 0.4)); return; }
  if (t < TZ[2]) { const x = zipX(t); runAt(hero, x, 0, HOOK(t), [1, 0, 0.1 * Math.sin(t * 3)], zipY(x, x, 1) - 1.5); return; }
  if (t < TZ[3]) { const u = prog(t, TZ[2], TZ[3]); const x = lerp(62.6, 63.6, u); runAt(hero, x, 0, mixPose(HOOK(t), CROUCHJ, u), [1, 0, 0], lerp(zipY(62.6, 62.6, 1) - 1.5, 0.6, u * u)); return; }
  if (t < JP[0][0]) { const x = lerp(63.6, 65.6, prog(t, TZ[3], JP[0][0])); runAt(hero, x, 0, t < TZ[3] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TZ[3], TZ[3] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0], 0.6); return; }
  for (let k = 0; k < JP.length - 1; k++) { const [a, xa, ya] = JP[k], [b, xb, yb] = JP[k + 1]; if (t < b) { const u = prog(t, a, b); const air = u < 0.8; runAt(hero, air ? lerp(xa, xb, u / 0.8) : xb, 0, air ? mixPose(JUMP, TUCK, Math.sin(Math.PI * u / 0.8) * 0.5) : mixPose(CROUCHJ, runPose(1), prog(u, 0.8, 1)), [1, 0, 0], air ? arcY(u, 0, 0.8, ya, yb, 1.0) : yb); return; } }
  if (t < TPL[0]) { const x = lerp(78.5, 81.6, prog(t, 18.05, TPL[0])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0], 0.6); return; }
  const trunk = (P, u) => new THREE.Vector3(...P[0]).lerp(new THREE.Vector3(...P[1]), u);
  if (t < TPL[1]) { const u = prog(t, TPL[0], TPL[1]); const p = trunk(P1, lerp(0.02, 0.42, u)); const pp = runPose(u * 9); pp.lean = 0.45; runAt(hero, p.x, p.z, pp, [1, 0, 0], p.y + 0.05); return; }
  const k1 = trunk(P1, 0.42), k2 = trunk(P2, 0.36);
  if (t < TPL[2]) { const u = prog(t, TPL[1], TPL[2]); runAt(hero, lerp(k1.x, k2.x - 0.5, u), lerp(k1.z, k2.z, u), mixPose(JUMP, FLY(0.4), Math.sin(Math.PI * u)), [1, 0, 0], arcY(u, 0, 1, k1.y, k2.y - 0.6, 1.2)); return; }
  if (t < TPL[3]) { runAt(hero, k2.x - 0.55, k2.z, { ...CROUCHJ, lean: -0.1, L: [1.4, -1.6, 0.14], R: [0.6, -0.9, 0.14] }, [1, 0, 0], k2.y - 0.6); return; }
  if (t < TPL[4]) { const u = prog(t, TPL[3], TPL[4]); runAt(hero, lerp(k2.x - 0.55, 90.6, u), lerp(k2.z, 0, u), mixPose(FLY(0.6), CROUCHJ, prog(u, 0.7, 1)), [1, 0, 0.2], arcY(u, 0, 1, k2.y - 0.6, 0.6, 0.8)); return; }
  if (t < TNT[0]) { const x = lerp(90.6, 92.0, prog(t, TPL[4], TNT[0])); runAt(hero, x, 0, t < TPL[4] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TPL[4], TPL[4] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0], gY(x)); return; }
  if (t < TNT[1]) { const u = prog(t, TNT[0], TNT[1]); const p = netPt(5.0, netA(TNT[1])); runAt(hero, lerp(92.0, p.x, u), 0.35 * u, mixPose(JUMP, HANG(0.3), u), [1, 0, 0], arcY(u, 0, 1, gY(92), p.y - 2.15, 0.6)); return; }
  if (t < TNT[2]) { const a = netA(t); const p = netPt(5.0, a); const pp = HANG(0.3 + 0.3 * Math.sin(t * 3)); runAt(hero, p.x, 0.35, pp, [Math.cos(a), Math.sin(a) * 0.4, 0], p.y - 2.15); return; }
  if (t < TNT[3]) { const u = prog(t, TNT[2], TNT[3]); const p0 = netPt(5.0, netA(TNT[2])); runAt(hero, lerp(p0.x, 102.5, u), lerp(0.35, 0, u), mixPose(FLY(0.6), CROUCHJ, prog(u, 0.75, 1)), [1, 0, 0], arcY(u, 0, 1, p0.y - 2.15, gY(102.5), 0.7)); return; }
  if (t < TBT[0]) { const x = lerp(102.5, 113.6, prog(t, TNT[3], TBT[0])); runAt(hero, x, 0, t < TNT[3] + 0.15 ? mixPose(CROUCHJ, runPose(1), prog(t, TNT[3], TNT[3] + 0.15)) : runPose(x * Math.PI / 1.15), [1, 0, 0]); return; }
  const bx_ = boatX(t);
  if (t < 25.4) { runAt(hero, bx_ - 1.85, 0, mixPose(runPose(1), SHOVE(t, 0), prog(t, TBT[0], 25.3)), [1, 0, 0]); return; }
  if (t < TBT[1]) { let k = 0; for (const p of PUSHES) k = Math.max(k, win(t, p - 0.25, p + 0.35, 0.15)); const look = Math.max(win(t, 28.6, 29.5, 0.2), win(t, 30.9, 31.5, 0.2)); const pose = mixPose(SHOVE(t, k), LOOKBACK, look * 0.7); runAt(hero, bx_ - 1.85 - 0.15 * k, 0, pose, [1, 0, 0.3 * look]); return; }
  if (t < TBT[2]) { runAt(hero, bx_ - 1.9, 0, SHOVE(t, 1), [1, 0, 0]); return; }
  if (t < TBT[3]) { const u = prog(t, TBT[2], TBT[3]); runAt(hero, lerp(boatX(TBT[2]) - 1.9, bx_ - 0.6, u), 0, mixPose(JUMP, CROUCHJ, prog(u, 0.6, 1)), [1, 0, 0], arcY(u, 0, 1, gY(boatX(TBT[2]) - 1.9), boatY(t, bx_) + 0.2, 0.9)); return; }
  const by = BOAT.position.y || boatY(t, bx_);
  if (t < TBT[4]) { runAt(hero, bx_ - 0.6, 0, CROUCHJ, [1, 0, 0], boatY(t, bx_) + 0.2); return; }
  if (t < TBT[5] + 0.4) { const u = prog(t, TBT[4], TBT[5]); runAt(hero, bx_ - 0.9, 0.25, POLE(u), [-1, 0, 0.2], boatY(t, bx_) + 0.2); return; }
  if (t < 36.0) { const u = ease(prog(t, TBT[5] + 0.4, 35.2)); runAt(hero, bx_ - 1.1, 0, mixPose(POLE(1), LOOKBACK, u), [-1, 0, 0.3], boatY(t, bx_) + 0.2); return; }
  runAt(hero, bx_ - 1.1, 0, t < 36.6 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 36.6, 37.1)), [-0.95, 0, 0.3], boatY(t, bx_) + 0.2);
}

function crewAt(t) {
  const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.0] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.4 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.4, 4.6)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, -1.0, prog(t, 5, 7));
      if (t < 8.0) { const x = Math.min(17.6, runX(t, ox - 0.2, 0.97)); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      const x0 = 17.6;
      if (t < 8.35) { const u = prog(t, 8.0, 8.35); pelAt(c, [x0 + 0.9 * u, 6 + lerp(0.95, 0.2, u * u), oz2], mixPose(runPose(2), PRONE, u), [lerp(1, 0, u), -u, 0], [u, 1 - u, 0]); continue; }
      if (t < 8.9) { pelAt(c, [x0 + 0.9, 6.2, oz2], PRONE, [0, -1, 0], [1, 0, 0]); continue; }
      { const u = prog(t, 8.9, 9.3); runAt(c, x0 + 0.6, oz2 + 0.2, COWER(t), [-1, 0, 0.3], 6); c.grey = prog(t, 9.0, 9.4); if (t > 9.3 && t < 11.2) c.tag = c.tagTxt; continue; } }
    if (key === 'B') { const oz2 = lerp(oz, 1.0, prog(t, 5, 7));
      if (t < 9.3) { const x = runX(t, ox + 0.3, 0.95); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2), f0); continue; }
      const x0 = runX(9.3, ox + 0.3, 0.95);
      if (t < 10.2) { const u = prog(t, 9.3, 10.2); const x = lerp(x0, BROCK[0] - 1.3, u), z = lerp(oz2, BROCK[1] + 0.6, u); runAt(c, x, z, runPose(x * Math.PI / 1.15 + 2), [0.6, 0, -0.8]); continue; }
      if (t < 11.2) { const u = prog(t, 10.2, 11.2); runAt(c, lerp(BROCK[0] - 1.3, BROCK[0] - 0.2, u), lerp(BROCK[1] + 0.6, BROCK[1], u), CLIMB(u), [0.6, 0, -0.8], 6 + BROCK[2] * ease(u) - 0.25); continue; }
      if (t < 11.6) { runAt(c, BROCK[0] - 0.2, BROCK[1], mixPose(CLIMB(1), SHOCK, prog(t, 11.2, 11.4)), [0.8, 0, 0.6], 6 + BROCK[2] - 0.25); continue; }
      runAt(c, BROCK[0] - 0.2, BROCK[1], COWER(t), [0.8, 0, 0.6], 6 + BROCK[2] - 0.25); c.grey = prog(t, 11.6, 12.0); if (t > 11.8 && t < 13.6) c.tag = c.tagTxt; continue; }
  }
}

// ---------- lizard meter icon ----------
const lIcon = col => { octx.beginPath(); octx.ellipse(-2, 0, 10, 4, 0, 0, 7); octx.fill(); octx.beginPath(); octx.ellipse(10, -1, 6, 3, 0, 0, 7); octx.fill(); octx.lineWidth = 3; octx.beginPath(); octx.moveTo(-10, 0); octx.quadraticCurveTo(-18, 4, -22, -2); octx.stroke(); for (const [x, s] of [[-6, 1], [-6, -1], [4, 1], [4, -1]]) { octx.beginPath(); octx.moveTo(x, 0); octx.lineTo(x + 3, s * 8); octx.stroke(); } };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#ffe0a0', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.05 * pulse(t, 4.4, 0.25) + 0.05 * pulse(t, TZ[3], 0.2) + PUSHES.reduce((s, p) => s + 0.03 * pulse(t, p, 0.2), 0) + 0.04 * pulse(t, TBT[3], 0.2);
  if (t > 4.3 && t < 5.6) fx.push(['debris', -8, 6.5, 0, 4.4, 20, 0.6, ['#3a7a2e', '#5a9a3a', '#2a5a20']]);
  if (t > 8.0 && t < 9.4) fx.push(['dust', 18.3, 6, -1.0, 8.3, 0.7, '160,140,100']);
  if (t > TZ[1] && t < TZ[2]) { hero.arms.L.hand.getWorldPosition(V4); if (Math.floor(t * 20) % 2 === 0) fx.push(['burst', V4.x, V4.y + 0.1, V4.z, t - 0.02, 4, '#ffd8a0', 0.25]); }
  for (const [x, z] of VENTS) fx.push(['flame', x, 0.45, z, 0.5, 0.5]);
  for (const [a, xa, ya] of JP.slice(1)) if (t > a - 0.1 && t < a + 1.2) fx.push(['dust', xa, ya, 0, a - 0.05, 0.35, '90,80,75']);
  if (t > TZ[3] && t < TZ[3] + 1.4) fx.push(['dust', 63.6, 0.6, 0, TZ[3], 0.6, '170,150,110']);
  if (t > TPL[3] - 0.05 && t < TPL[3] + 1.0) fx.push(['debris', 88.2, 3.0, 0.0, TPL[3], 12, 0.5, ['#6a5a38', '#3a7a2e']]);
  if (t > TNT[3] && t < TNT[3] + 1.4) fx.push(['dust', 102.5, 0.6, 0, TNT[3], 0.6, '220,200,150']);
  for (let k = 0; k < 3; k++) { const b = LZB[k](t); if ((b.x > IN0 && b.x < IN1) || (b.x > SHORE - 0.5 && t > 33.6)) fx.push(['splash', b.x + 0.8, 0.02, b.z, Math.floor(t * 2.5) / 2.5, 0.45]); }
  for (const p of PUSHES) if (t > p && t < p + 1.2) fx.push(['dust', boatX(t) - 1.2, gY(boatX(t) - 1.2), 0.6, p, 0.45, '220,200,150']);
  if (t > 32.9 && t < 34.4) fx.push(['splash', boatX(t) + 1.6, 0.02, 0, 33.0, 1.0]);
  if (t > 33.4 && t < 35.4) fx.push(['splash', boatX(t) + 1.8, 0.02, 0, Math.floor(t * 2) / 2, 0.5]);
  render3D(cam, shk, 0.35);
  if ((t > D1 && t < 7.6) || (t > TZ[1] && t < TZ[2])) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [9.0, 11.6], '1 ESCAPED', TBT[5], D2);
    { hero.pelvis.getWorldPosition(V3); const b = LZB[0](t); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(Math.hypot(V3.x - b.x, V3.z - b.z) - 2.5, 0, 40), 22, 'LIZARDS', lIcon); }
    cap('3 LANDED ON THE ISLAND.', win(t, 0.3, 2.35), cy + 40); cap('THE BUSHES HISSED.', win(t, 2.45, 4.6), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap('ONE TRIPPED.', win(t, 8.2, 9.8), cy + 50); cap('ONE CLIMBED. NO WAY DOWN.', win(t, 10.0, 11.9), cy + 50);
    cap('THE OLD ROPE.', win(t, 12.1, 14.6), cy + 50); cap('ROCK. ROCK. ROCK.', win(t, 15.2, 18.0), cy + 50); cap('PALM TO PALM.', win(t, 18.4, 20.5), cy + 50, RED, 56);
    cap('GRAB THE NET.', win(t, 20.8, 23.0), cy + 50); cap('THE BOAT.', win(t, 23.6, 25.6), cy + 50, RED, 60);
    cap("IT WON'T MOVE.", win(t, 26.2, 28.4), cy + 50, '#fff', 60); cap("THEY'RE COMING.", win(t, 28.6, 30.9), cy + 50); cap('ONE MORE PUSH.', win(t, 31.1, 32.75), cy + 50, RED, 62);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, TBT[5], 0.3));
};
