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
// ================= KRAKEN SHIP — 3 sailors, a night sea, a kraken. 40 s =================
const D1 = 5, D2 = 33;
const DECK = 3.2;
const gY = x => DECK;

// ---------- textures ----------
const skyT = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02040c'); gr.addColorStop(0.55, '#0a1530'); gr.addColorStop(0.8, '#1c2c50'); gr.addColorStop(1, '#2a3a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; g.fillRect(Math.random() * w, Math.random() * h * 0.6, 1, 1); } });
const plankT = TX(512, 512, (g, w, h) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = `hsl(28,${30 + Math.random() * 15}%,${22 + Math.random() * 10}%)`; g.fillRect(0, y, w, 30); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y + 30, w, 2); } speck(g, w, h, 20000, 0.25); });
const sailT = TX(256, 256, (g, w, h) => { g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 42) { g.fillStyle = 'rgba(120,100,70,.35)'; g.fillRect(x, 0, 2, h); } speck(g, w, h, 8000, 0.15); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(90,70,50,.15)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 20, 0, 7); g.fill(); } });
const tentT = TX(256, 256, (g, w, h) => { g.fillStyle = '#6a2440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,8,20' : '160,70,100'},${0.2 + Math.random() * 0.3})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 7); g.fill(); } for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(230,180,190,.6)'; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 5, 0, 7); g.fill(); } });

// ---------- sea, sky ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0x182a48, 0.009);
const seaM = std(0x1a3050, 0.18, 0.55);
{ const g = new THREE.PlaneGeometry(600, 600, 200, 200); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.15 * Math.sin(p.getX(i) * 0.6) + 0.12 * Math.sin(p.getY(i) * 0.9 + p.getX(i) * 0.3)); g.computeVertexNormals(); const s = new THREE.Mesh(g, seaM); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; scene.add(s); }
{ const m = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf0f0e0 })); m.position.set(160, 95, -260); scene.add(m); }

// ---------- ships ----------
const woodM = std(0xffffff, 0.8, 0, { map: plankT }), darkW = std(0x3a2618, 0.85, 0, { flatShading: true }), ropeM = std(0xb8a078, 0.9), sailM = std(0xffffff, 0.9, 0, { map: sailT, side: THREE.DoubleSide });
function buildShip(G, x0, x1, masts) { const L = x1 - x0, cx = (x0 + x1) / 2;
  const bxg = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; G.add(o); return o; };
  bxg(L - 6, 4.2, 6, darkW, cx - 1, DECK - 2.1, 0); bxg(L - 6, 0.1, 5.9, woodM, cx - 1, DECK + 0.01, 0);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 4.2, 3), darkW); b.position.set(x1 - 4, DECK - 2.1, 0); b.scale.z = 0.88; b.castShadow = true; G.add(b); const d = new THREE.Mesh(new THREE.CylinderGeometry(3.38, 3.38, 0.1, 3), woodM); d.position.set(x1 - 4, DECK + 0.01, 0); d.scale.z = 0.87; G.add(d); }
  bxg(5, 2.2, 6.2, darkW, x0 + 2.5, DECK + 1.1, 0); bxg(5, 0.1, 6.1, woodM, x0 + 2.5, DECK + 2.21, 0);
  for (const z of [-3, 3]) bxg(L - 6, 0.7, 0.14, darkW, cx - 1, DECK + 0.35, z);
  { const pts = []; for (const z of [-1, 1]) for (let i = 0; i <= 4; i++) { const x = x1 - 4 + 1.7 * Math.cos(i / 4 * 2.09 * z) * 0 + (x1 - 2 - (x1 - 4)) * 0; } }
  for (const [x, z] of [[x1 - 5.4, 2.6], [x1 - 5.4, -2.6], [x1 - 3.6, 1.6], [x1 - 3.6, -1.6], [x1 - 1.6, 0.4], [x1 - 1.6, -0.4]]) bxg(0.14, 0.9, 0.14, darkW, x, DECK + 0.45, z);
  cylBetween([x1 - 0.6, DECK + 0.4, 0], [x1 + 5, DECK + 3.4, 0], 0.16, 0.08, darkW, 6, G);
  const out = []; masts.forEach(({ x, h, yards }) => { cylBetween([x, DECK - 1, 0], [x, DECK + h, 0], 0.26, 0.17, darkW, 8, G); const ys = [];
    yards.forEach(([y, w]) => { cylBetween([x, DECK + y, -w], [x, DECK + y, w], 0.1, 0.1, darkW, 6, G); ys.push(DECK + y); });
    cylBetween([x, DECK + h, 0], [x1 + 5, DECK + 3.4, 0], 0.025, 0.025, ropeM, 4, G);
    for (const s of [-1, 1]) { cylBetween([x - 0.8, DECK + 0.6, s * 2.95], [x - 0.15, DECK + h * 0.75, s * 0.25], 0.03, 0.03, ropeM, 4, G); cylBetween([x + 0.8, DECK + 0.6, s * 2.95], [x + 0.15, DECK + h * 0.75, s * 0.25], 0.03, 0.03, ropeM, 4, G);
      for (let k = 1; k < 18; k++) { const u = k / 18; const a = [lerp(x - 0.8, x - 0.15, u), lerp(DECK + 0.6, DECK + h * 0.75, u), lerp(s * 2.95, s * 0.25, u)], b = [lerp(x + 0.8, x + 0.15, u), a[1], a[2]]; cylBetween(a, b, 0.015, 0.015, ropeM, 3, G); } }
    out.push({ x, h, ys }); });
  const lan = new THREE.PointLight(0xffa040, 18, 16, 1.6); lan.position.set(x0 + 4.5, DECK + 3.4, 2.5); G.add(lan); const lm = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060 })); lm.position.copy(lan.position); G.add(lm);
  const lan2 = new THREE.PointLight(0xffa040, 12, 14, 1.6); lan2.position.set(cx + 2, DECK + 2.6, -2.6); G.add(lan2); const lm2 = lm.clone(); lm2.position.copy(lan2.position); G.add(lm2);
  return out; }
const SH1 = new THREE.Group(); scene.add(SH1); const MA1 = buildShip(SH1, 0, 30, [{ x: 7, h: 17, yards: [[9, 4], [14, 3]] }, { x: 15, h: 15.4, yards: [[9.5, 4.2], [13.2, 3.2]] }, { x: 23, h: 12, yards: [[9.4, 3.6]] }]);
const SH2 = new THREE.Group(); SH2.position.set(1.5, 0, -16); scene.add(SH2); buildShip(SH2, 0, 31, [{ x: 8, h: 16, yards: [[9, 4], [13.5, 3]] }, { x: 17, h: 16.5, yards: [[9.5, 4.2]] }, { x: 27, h: 15, yards: [[13.8, 7.6]] }]);
// sails (ship 1 mast 1 & 2 set, mast 3 = the one he cuts)
function sail(G, x, y0, y1, w) { const g = new THREE.PlaneGeometry(2 * w, y1 - y0, 10, 10); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = (p.getY(i) + (y1 - y0) / 2) / (y1 - y0); p.setZ(i, 0.7 * (1 - u * u) * Math.sin(Math.PI * v)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, sailM); m.rotation.y = Math.PI / 2; m.position.set(x + 0.25, (y0 + y1) / 2, 0); m.castShadow = true; G.add(m); return m; }
sail(SH1, 7, DECK + 9.2, DECK + 13.8, 2.8); sail(SH1, 15, DECK + 9.7, DECK + 13.0, 3.0); const SAIL3 = sail(SH1, 23, DECK + 1.9, DECK + 9.2, 3.2); SAIL3.position.x = 23.35;
sail(SH2, 8, DECK + 9.2, DECK + 13.3, 2.8); sail(SH2, 17, DECK + 3, DECK + 9.3, 3.2);
const CUT = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.3), new THREE.MeshBasicMaterial({ color: 0x050505 })); SH1.add(CUT);
// hatch on ship 1
const HATCH = new THREE.Vector3(10.5, DECK, -1.0);
{ const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.4), darkW); f.position.set(HATCH.x, DECK + 0.08, HATCH.z); SH1.add(f); const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: 0x050302 })); hole.rotation.x = -Math.PI / 2; hole.position.set(HATCH.x, DECK + 0.22, HATCH.z); SH1.add(hole); }
const LID = new THREE.Group(); LID.position.set(HATCH.x - 0.7, DECK + 0.22, HATCH.z); SH1.add(LID); { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.2), woodM); l.position.x = 0.7; l.castShadow = true; LID.add(l); }
// cable mast2 -> mast3, swing rope from ship 2
const CAB0 = new THREE.Vector3(15, DECK + 15.0, 0), CAB1 = new THREE.Vector3(23, DECK + 11.0, 0);
cylBetween(CAB0.toArray(), CAB1.toArray(), 0.035, 0.035, ropeM, 5, SH1);
const PIV = new THREE.Vector3(27, DECK + 13.8, 7.4), RL = 13.6;     // ship-2 local pivot (yard end toward ship 1)
const ROPE = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 5), ropeM); scene.add(ROPE);

// ================= KRAKEN TENTACLES =================
const tentM = std(0xffffff, 0.45, 0.1, { map: tentT });
const NS = 20;
function makeTent(r0) { const segs = [], joints = []; for (let i = 0; i < NS; i++) { const a = r0 * (1 - i / NS) + 0.06, b = r0 * (1 - (i + 1) / NS) + 0.06; const m = new THREE.Mesh(new THREE.CylinderGeometry(b, a, 1, 9), tentM); m.castShadow = true; scene.add(m); segs.push(m); const j = new THREE.Mesh(new THREE.SphereGeometry(b, 9, 6), tentM); scene.add(j); joints.push(j); } return { segs, joints, r0 }; }
// [t, x, y, z] tip keys in world (ship-1 local for ship-bound ones), base point, curl
const TK = [
  { base: [13, -2, 7], r: 0.75, ship: true, K: [[0, 13, -5, 7], [3.9, 13, -3, 7], [4.7, 12.5, 9, 5.2], [5.6, 15, 10, 3], [6.2, 18.2, DECK + 0.4, 0.8], [6.9, 17, 9, 5], [10.6, 15.5, 10, 6], [11.6, 15.6, DECK + 10, 2.4], [12.4, 17, 8, 6], [15.0, 21, 6, 4], [15.6, 23.3, DECK + 6.4, 0.5], [19.0, 23.3, DECK + 6.2, 0.5], [20.4, 30, 5, 6], [21.6, 26.5, DECK + 0.5, -1.5], [22.2, 24.5, DECK + 0.6, -3.5], [23.4, 22, 2, -7], [24.4, 15, -5, -7], [41, 15, -5, -7]] },
  { base: [22, -2, 7.5], r: 0.62, ship: true, K: [[0, 22, -5, 7.5], [9.8, 22, -4, 7.5], [10.3, 21.8, 7, 5.2], [10.6, 21.0, DECK + 1.2, 2.3], [11.6, 24, 11, 8.5], [12.6, 25, -4, 9.5], [41, 25, -4, 9.5]] },
  { base: [9, -2, -7], r: 0.62, ship: true, K: [[0, 9, -5, -7], [7.6, 9, -4, -7], [8.1, 9.5, 8, -4.5], [8.55, HATCH.x + 0.1, DECK + 0.45, HATCH.z], [9.2, 9.6, 6, -4.5], [10.2, 9, -4, -7], [25.5, 9, -4, -7], [26.6, 12, 7, -4.5], [28, 14.5, DECK + 0.6, -2.6], [41, 14.5, DECK + 0.6, -2.6]] },
  { base: [5, -2, 7], r: 0.7, ship: true, K: [[0, 5, -5, 7], [26.0, 5, -4, 7], [27.0, 6, 8, 5], [28.6, 6.8, DECK + 5, 0.2], [41, 6.8, DECK + 5, 0.2]] },
  { base: [27, -2, -7], r: 0.66, ship: true, K: [[0, 27, -5, -7], [27.5, 27, -4, -7], [28.6, 26, 9, -4], [30.0, 23.2, DECK + 7, -0.3], [41, 23.2, DECK + 7, -0.3]] },
  { base: [18, -2, 9], r: 0.8, ship: false, K: [[0, 18, -5, 9], [31.0, 18, -4, 9], [32.2, 19, 12, 6], [34.0, 16, 11, 4], [36.0, 14, 8, 3], [41, 14, 8, 3]] }];
const TS = TK.map(o => { const X = smoothTable(t => kf(o.K, t, 1), 9), Y = smoothTable(t => kf(o.K, t, 2), 9), Z = smoothTable(t => kf(o.K, t, 3), 9); return t => new THREE.Vector3(tb(X, t), tb(Y, t), tb(Z, t)); });
const TENT = TK.map(o => makeTent(o.r));
const W1 = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(SH1.matrixWorld);
const W2 = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(SH2.matrixWorld);
function poseTent(k, t) { const o = TK[k], T = TENT[k]; let tip = TS[k](t); if (o.ship) tip = W1(tip.x, tip.y, tip.z); else if (t > 34.6) tip.y -= sinkY(t) * 0.5;
  const B = new THREE.Vector3(...o.base); if (o.ship) { const w = W1(B.x, B.y, B.z); B.x = w.x; B.z = w.z; }
  const vis = tip.y > -1.5; T.segs.forEach(s => s.visible = vis); T.joints.forEach(s => s.visible = vis); if (!vis) return;
  const C = B.clone().lerp(tip, 0.5); C.y = Math.max(B.y, tip.y) + 2.5; const side = new THREE.Vector3(tip.z - B.z, 0, B.x - tip.x).normalize();
  const P = []; for (let i = 0; i <= NS; i++) { const s = i / NS; const a = B.clone().multiplyScalar((1 - s) * (1 - s)).addScaledVector(C, 2 * s * (1 - s)).addScaledVector(tip, s * s);
    const wig = 0.35 * Math.sin(s * 6 - t * 3 + k) * Math.sin(Math.PI * s); a.addScaledVector(side, wig); const cu = Math.pow(Math.max(0, s - 0.75) / 0.25, 1.5) * 0.7; a.y += cu * Math.sin(t * 4 + k) * 0.6; a.addScaledVector(side, cu * Math.cos(t * 4 + k) * 0.6); P.push(a); }
  for (let i = 0; i < NS; i++) { place(T.segs[i], P[i], P[i + 1]); T.joints[i].position.copy(P[i + 1]); } }

// ---------- timeline ----------
const sinkY = t => 13 * Math.pow(ease(prog(t, 34.8, 40)), 1.2);
const V = 3.4, X0 = 5 + 1.1 * 3.2;
const walkX = t => 5 + 1.1 * Math.min(t, 3.2);
const TC = [8.0, 12.2];                 // climb shrouds
const TZ = [12.55, 12.8, 15.0, 15.25];  // grab cable, zip, arrive
const TK3 = [16.6, 16.9, 19.5];         // jump to sail, knife slide, land
const TJ = [21.3, 21.9];                // hop over tentacle
const TSW = [33.0, 33.3, 34.3, 34.65];  // leap, grab rope, release, land on ship 2
const RAIL = [28.0, -2.2];
function survivors(t) { return 3 - (t > 8.5) - (t > 11.0); }
const SHROUD = u => [lerp(15, 15, u), lerp(DECK + 0.6, DECK + 15.4 * 0.75, u), lerp(2.95, 0.25, u)];
const ropeA = t => t < TSW[1] ? -0.32 - 0.16 * Math.sin(t * 1.5) * clamp((t - 24) / 3) - 0.1 * ease(prog(t, 31.5, TSW[1])) : t < TSW[2] ? lerp(-0.6, 0.5, ease(prog(t, TSW[1], TSW[2]))) : 0.5 * Math.cos((t - TSW[2]) * 1.6) * Math.exp(-(t - TSW[2]) * 0.4);
const ropeEnd = t => { SH2.updateMatrixWorld(true); const p = W2(PIV.x, PIV.y, PIV.z); const a = ropeA(t); return [p, new THREE.Vector3(p.x, p.y - RL * Math.cos(a), p.z - RL * Math.sin(a))]; };
const KNIFE = t => ({ ...HANG(0.2), lean: 0.15, L: [0.6, -0.5, 0.2], R: [0.1, -0.2, 0.2], aL: [0.5, 2.5, 0.3, 0], aR: [0.4, 1.2, 1.4, 0] });

function story(t) { reset(); fx = [];
  // ship motion
  const tilt = 0.07 * ease(prog(t, 26.2, 32.6)); SH1.rotation.set(0.012 * Math.sin(t * 0.8) + tilt + 0.3 * ease(prog(t, 34.8, 39.5)), 0, 0.008 * Math.sin(t * 0.6) + 0.12 * ease(prog(t, 35, 40))); SH1.position.y = 0.06 * Math.sin(t * 0.9) - sinkY(t);
  SH2.rotation.set(0.012 * Math.sin(t * 0.7 + 1), 0, 0.008 * Math.sin(t * 0.5 + 1)); SH2.position.y = 0.06 * Math.sin(t * 0.8 + 1);
  SH1.updateMatrixWorld(true); SH2.updateMatrixWorld(true);
  TENT.forEach((T, k) => poseTent(k, t));
  // lid: open while A hides, slammed by the tentacle
  LID.rotation.z = t < 7.0 ? 0 : t < 8.5 ? 1.7 * ease(prog(t, 7.0, 7.4)) : 1.7 * (1 - ease(prog(t, 8.5, 8.62))) + 0.25 * win(t, 8.62, 10.2, 0.15);
  heroAt(t); crewAt(t);
  // rope
  { const [p, e] = ropeEnd(t); if (t > TSW[1] && t < TSW[2]) { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V4); e.copy(V4); } place(ROPE, p, e); }
  // sail cut
  { const y = t < TK3[1] ? DECK + 9.1 : lerp(DECK + 9.1, DECK + 2.0, ease(prog(t, TK3[1], TK3[2] - 0.1))); const top = DECK + 9.1; CUT.visible = t > TK3[1]; CUT.position.set(23.42, (top + y) / 2, 0.6); CUT.scale.y = Math.max(0.01, top - y); }
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5, DECK + 2.2, 6.8], look: [x - 1, DECK + 1.3, 0], fov: 56 }; }
  else if (t < D1) { const x = walkX(Math.min(t, 3.2)); cam = { cp: [x - 1.2, DECK + 3.0, -6.8], look: [x + 1.8, DECK + 2.2, 5], fov: 60 }; }
  else if (t < 7.2) cam = { cp: [hx + 4.5, hy + 2.2, 7.5], look: [hx - 1, hy + 0.6, 0], fov: 58 };
  else if (t < 9.7) { const h = W1(HATCH.x, DECK, HATCH.z); cam = { cp: [h.x + 2.5, h.y + 2.6, h.z + 7], look: [h.x, h.y + 0.8, h.z], fov: 58 }; }
  else if (t < 11.8) { B.pelvis.getWorldPosition(V4); cam = { cp: [V4.x - 2.5, Math.max(5, V4.y + 1.2), 9], look: [V4.x + 0.3, V4.y + 1.0, 2], fov: 60 }; }
  else if (t < TZ[0]) cam = { cp: [hx + 4, hy + 0.5, 8], look: [hx, hy + 0.8, 0], fov: 58 };
  else if (t < TZ[3]) cam = { cp: [hx - 1.5, hy + 0.5, 8.5], look: [hx + 1.5, hy - 0.2, 0], fov: 60 };
  else if (t < TK3[0]) cam = { cp: [hx + 3, hy + 0.2, 7], look: [hx - 0.5, hy - 1.2, 0], fov: 60 };
  else if (t < TK3[2]) cam = { cp: [30, Math.max(DECK + 2.5, hy + 0.5), 6], look: [23.5, hy - 0.3, 0.3], fov: 60 };
  else if (t < 23.4) cam = { cp: [hx - 2.5, hy + 1.6, 6.8], look: [hx + 1.5, hy + 0.6, 0], fov: 58 };
  else if (t < 26.4) cam = { cp: [hx - 2.2, hy + 1.8, 3.2], look: [hx + 1.5, 6, -10], fov: 60 };
  else if (t < 28.6) cam = { cp: [24, 7.5, 10], look: [26.5, 5, -3], fov: 58 };
  else if (t < 30.8) cam = { cp: [hx + 1.8, hy + 0.3, hz + 3.4], look: [hx - 1.2, hy + 1.8, hz - 2], fov: 60 };
  else if (t < 32.78) cam = { cp: [hx - 2.2, hy + 1.5, 2.8], look: [hx + 1.2, 5.5, -10], fov: 58 };
  else if (t < TSW[3] + 0.2) cam = { cp: [hx + 11, hy + 1.5, hz + 2], look: [hx, hy + 0.3, hz], fov: 60 };
  else if (t < 37.2) cam = { cp: [hx - 1.2, hy + 2.3, hz - 4.5], look: [hx + 1, hy - 0.2, hz + 12], fov: 58 };
  else { const u = ease(prog(t, 37.2, 40)); cam = { cp: [lerp(30, 29.6, u), DECK + 3.0, lerp(-21, -20, u)], look: [25, 2.5, 2], fov: 58 }; }
  return cam; }

function heroAt(t) {
  const deck = (x, z) => W1(x, DECK, z);
  const R1 = (x, z, pose, fwd, dy = 0) => { const p = deck(x, z); runAt(hero, p.x, p.z, pose, fwd, p.y + dy); };
  if (t < 3.2) { const x = walkX(t); R1(x, 0.6, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(3.2); const turn = ease(prog(t, 3.5, 3.9)); R1(x, 0.6, t > 4.5 ? mixPose(LOOKUP(t), SHOCK, prog(t, 4.6, 4.8)) : breathe(LOOKBACK, t), [Math.cos(turn * 1.3), 0, Math.sin(turn * 1.3)]); return; }
  if (t < 6.0) { const u = prog(t, D1, 6.0); const x = lerp(8.5, 13.5, u); R1(x, 0.6, runPose(x * Math.PI / 1.1, 1), [1, 0, 0]); return; }
  if (t < 6.6) { R1(13.6, 0.6, mixPose(SKID, SHOCK, prog(t, 6.2, 6.5)), [1, 0, 0]); return; }
  if (t < TC[0]) { const u = prog(t, 6.6, TC[0]); const x = lerp(13.6, 15, u), z = lerp(0.6, 2.4, u); R1(x, z, runPose(u * 9, 1), [0.6, 0, 0.8]); return; }
  if (t < TC[1]) { const u = prog(t, TC[0], TC[1]); const s = SHROUD(u); const p = W1(...s); runAt(hero, p.x, p.z + 0.35, LADDER(u * 26), [0, 0, -1], p.y - 1.0); return; }
  if (t < TZ[0]) { const p = W1(15, DECK + 13.2, 0.2); runAt(hero, p.x + 0.2, p.z, mixPose(CROUCHJ, LOOKBACK, prog(t, TC[1], TC[1] + 0.2) * 0.4), [1, 0, 0], p.y + 0.1); return; }
  if (t < TZ[1]) { const u = prog(t, TZ[0], TZ[1]); const a = W1(15.25, DECK + 13.3, 0.2), b = CAB0.clone().lerp(CAB1, 0.04); const bw = W1(b.x, b.y, 0.15); handsAt(hero, [lerp(a.x + 0.2, bw.x, u), lerp(a.y + 2, bw.y, u) + 0.4 * Math.sin(Math.PI * u), 0.15], mixPose(JUMP, HANG(0.3), u), [0, 1]); return; }
  if (t < TZ[2]) { const u = Math.pow(prog(t, TZ[1], TZ[2]), 1.3); const b = CAB0.clone().lerp(CAB1, lerp(0.04, 0.96, u)); const bw = W1(b.x, b.y - 0.05, 0.15); handsAt(hero, [bw.x, bw.y, 0.15], HANG(0.5 + 0.2 * Math.sin(t * 4)), [0.15, 1]); return; }
  if (t < TK3[0]) { const u = prog(t, TZ[2], TZ[3]); const p = W1(23.25, DECK + 9.5, 0.25); runAt(hero, p.x, p.z, mixPose(HANG(0.5), BALANCE(t), u), [1, 0, 0], p.y); return; }
  if (t < TK3[1]) { const u = prog(t, TK3[0], TK3[1]); const p = W1(lerp(23.25, 23.75, u), DECK + 9.0 + 0.3 * Math.sin(Math.PI * u), 0.6); handsAt(hero, [p.x, p.y, p.z], mixPose(BALANCE(t), KNIFE(t), u), [0, 1]); return; }
  if (t < TK3[2]) { const u = ease(prog(t, TK3[1], TK3[2] - 0.1)); const p = W1(23.75, lerp(DECK + 9.0, DECK + 2.0, u), 0.6); handsAt(hero, [p.x, p.y, p.z], KNIFE(t), [0, 1]); return; }
  if (t < TJ[0]) { const u = prog(t, TK3[2], TJ[0]); const x = lerp(23.8, 25.6, u); R1(x, lerp(0.6, -0.6, u), u < 0.2 ? mixPose(CROUCHJ, runPose(1), u / 0.2) : runPose(x * Math.PI / 1.1, 1), [1, 0, 0]); return; }
  if (t < TJ[1]) { const u = prog(t, TJ[0], TJ[1]); const x = lerp(25.6, 27.2, u); R1(x, -0.6, mixPose(JUMP, TUCK, Math.sin(Math.PI * u)), [1, 0, 0], 1.3 * Math.sin(Math.PI * u)); return; }
  if (t < 23.0) { const u = prog(t, TJ[1], 23.0); R1(lerp(27.2, RAIL[0], u), lerp(-0.6, RAIL[1], u), u < 0.2 ? mixPose(CROUCHJ, runPose(1), u / 0.2) : runPose(u * 8, 1 - u), [0.4, 0, -0.9]); return; }
  if (t < 30.6) { let p = t < 26.4 ? EDGE_LOOK(t) : mixPose(BACKED(t), EDGE_LOOK(t), 0.5 + 0.5 * Math.sin(t * 0.9)); const s = Math.max(win(t, 26.6, 27.6, 0.2), win(t, 28.6, 29.2, 0.15)); p = mixPose(p, COWER(t), s); R1(RAIL[0], RAIL[1], p, [0.1, 0, -1]); return; }
  if (t < TSW[0]) { R1(RAIL[0], RAIL[1], mixPose(EDGE_LOOK(t), CROUCHJ, prog(t, 31.6, 32.4)), [0.1, 0, -1]); return; }
  if (t < TSW[1]) { const u = prog(t, TSW[0], TSW[1]); const p = deck(RAIL[0], RAIL[1]); const [, e] = ropeEnd(TSW[1]); handsAt(hero, [lerp(p.x, e.x, u), lerp(p.y + 2.2, e.y, u) + 0.6 * Math.sin(Math.PI * u), lerp(p.z, e.z, u)], mixPose(JUMP, HANG(0.3), u), [0, 1]); return; }
  if (t < TSW[2]) { const [, e] = ropeEnd(t); handsAt(hero, [e.x, e.y, e.z], HANG(0.5), [0, 1]); return; }
  if (t < TSW[3]) { const u = prog(t, TSW[2], TSW[3]); const [, e] = ropeEnd(TSW[2]); const d = W2(27, DECK, 1.2); runAt(hero, lerp(e.x, d.x, u), lerp(e.z, d.z, u), mixPose(FLY(0.6), CROUCHJ, prog(u, 0.6, 1)), [0, 0, -1], lerp(e.y - 2.3, d.y, u * u)); return; }
  const d = W2(27, DECK, 1.2); runAt(hero, d.x, d.z, t < 35.2 ? mixPose(CROUCHJ, LOOKBACK, prog(t, TSW[3], 35.2)) : t < 37.4 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 37.4, 37.9)), [0, 0, 1], d.y);
}

function crewAt(t) {
  const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.4] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t > 13) continue;
    const R1 = (x, z, pose, fwd, dy = 0) => { const p = W1(x, DECK, z); runAt(c, p.x, p.z, pose, fwd, p.y + dy); };
    if (t < 3.2) { const x = walkX(t) + ox; R1(x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(3.2) + ox; const turn = ease(prog(t, 3.4, 3.8)); R1(x, oz, t > 4.5 ? mixPose(LOOKUP(t), SHOCK, prog(t, 4.6, 4.8)) : breathe(LOOKBACK, t + ox), [Math.cos(turn * 1.3), 0, Math.sin(turn * 1.3)]); continue; }
    if (key === 'A') { const x0 = walkX(3.2) + ox;
      if (t < 7.0) { const u = prog(t, D1, 7.0); R1(lerp(x0, HATCH.x, u), lerp(oz, HATCH.z, u), runPose(u * 10, 1), [1, 0, -0.2]); continue; }
      const u = prog(t, 7.0, 7.7); const p = W1(HATCH.x, DECK, HATCH.z); runAt(c, p.x, p.z, t < 8.4 ? CROUCHJ : SCARED(t), [0, 0, 1], p.y - lerp(0, 1.45, ease(u))); c.clipY = p.y + 0.15; c.grey = prog(t, 8.5, 8.9); if (t > 8.9 && t < 10.4) c.tag = c.tagTxt; if (t > 10.4) c.root.visible = false; continue; }
    if (key === 'B') { const x0 = walkX(3.2) + ox;
      if (t < 6.6) { const u = prog(t, D1, 6.6); R1(lerp(x0, 21, u), lerp(oz, 2.2, u), runPose(u * 12, 1), [1, 0, 0.2]); continue; }
      if (t < 10.6) { R1(21, 2.2, t < 9.9 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, SHOCK, prog(t, 9.9, 10.1)), [-0.6, 0, 0.8]); continue; }
      const tip = TS[1](t); const w = W1(tip.x, tip.y, tip.z); pelAt(c, [w.x, w.y - 0.4, w.z], SCARED(t), [1, 0, 0]); c.grey = prog(t, 10.8, 11.2); if (t > 11.0 && t < 12.2) c.tag = c.tagTxt; continue; }
  }
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x6080c0, 0x202838, 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xc8d8ff, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 160 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
sun.position.set(60, 50, -40); sun.target.position.set(18, 0, -6);
renderer.toneMappingExposure = 1.45;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'cap', tag: 'HID BELOW', bulk: 0.1 }, { acc: 'glasses', tag: 'GRABBED', bulk: 0.06 }]);

const kIcon = col => { octx.lineWidth = 4; octx.beginPath(); octx.moveTo(-20, 8); octx.quadraticCurveTo(-10, -14, 0, 0); octx.quadraticCurveTo(8, 12, 18, -6); octx.stroke(); octx.beginPath(); octx.arc(18, -6, 3, 0, 7); octx.fill(); };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#c0d0ff', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 4.6, 0.3) + 0.08 * pulse(t, 6.2, 0.3) + 0.06 * pulse(t, 8.55, 0.25) + 0.05 * pulse(t, 10.6, 0.25) + 0.06 * pulse(t, 15.6, 0.3) + 0.05 * pulse(t, 21.6, 0.25) + 0.05 * clamp((t - 26.4) / 4) * (t < 32.8 ? 1 : 0) + 0.04 * pulse(t, TSW[3], 0.2) + 0.05 * clamp((t - 34.8) / 2) * (t < 39.5 ? 1 : 0);
  for (let k = 0; k < TK.length; k++) { const o = TK[k]; for (let i = 1; i < o.K.length; i++) { const [a, , y] = o.K[i], [, , y0] = o.K[i - 1]; if ((y0 < -2 && y > 0) && t > a - 0.9 && t < a + 0.6) { const B0 = o.ship ? W1(...o.base) : new THREE.Vector3(...o.base); fx.push(['splash', B0.x, 0, B0.z, a - 0.8, 1.3]); } } }
  if (t > 6.1 && t < 7.6) { const p = W1(18.2, DECK, 0.8); fx.push(['debris', p.x, p.y + 0.2, p.z, 6.2, 30, 0.7, ['#6a4a30', '#3a2618', '#a08060']]); }
  if (t > 8.5 && t < 9.8) { const p = W1(HATCH.x, DECK, HATCH.z); fx.push(['debris', p.x, p.y + 0.3, p.z, 8.55, 14, 0.5, ['#6a4a30', '#3a2618']]); }
  if (t > TK3[1] && t < TK3[2]) { hero.arms.R.hand.getWorldPosition(V4); fx.push(['burst', V4.x, V4.y, V4.z, t - 0.02, 5, '#fff0d0', 0.3]); }
  if (t > 15.5 && t < 17) { const p = W1(23, DECK + 6.4, 0.4); fx.push(['debris', p.x, p.y, p.z, 15.6, 16, 0.5, ['#3a2618', '#6a4a30']]); }
  if (t > 34.8 && t < 40) { fx.push(['splash', 14, 0, 3.5, Math.floor(t * 1.5) / 1.5, 1.4]); fx.push(['splash', 24, 0, -3.5, Math.floor(t * 1.5 + 0.5) / 1.5, 1.2]); }
  render3D(cam, shk, 0.5);
  if ((t > D1 && t < 6.0) || (t > TZ[1] && t < TZ[2]) || (t > TSW[1] && t < TSW[2])) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.5); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.5, 11.0], '1 ESCAPED', TSW[3], D2);
    { hero.pelvis.getWorldPosition(V3); let d = 99; for (let k = 0; k < TK.length; k++) { const s = TENT[k].segs[NS - 1]; if (s.visible) d = Math.min(d, s.position.distanceTo(V3)); } meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(d - 1, 0, 30), 16, 'KRAKEN', kIcon); }
    cap('3 SAILORS. CALM NIGHT.', win(t, 0.3, 2.35), cy + 40); cap('THE WATER MOVED.', win(t, 2.45, 4.5), cy + 40);
    cap('RUN.', win(t, 5.05, 6.6), cy + 50, RED, 96);
    cap('ONE HID IN THE HOLD.', win(t, 7.3, 9.6), cy + 50); cap('ONE WAS GRABBED.', win(t, 10.0, 11.7), cy + 50);
    cap('CLIMB.', win(t, 11.8, 12.5), cy + 50, RED, 64); cap('THE CABLE.', win(t, 12.6, 15.0), cy + 50);
    cap('CUT THE SAIL.', win(t, 16.6, 19.3), cy + 50, RED, 60); cap('JUMP.', win(t, 21.1, 22.2), cy + 50);
    cap('THE OTHER SHIP.', win(t, 23.4, 26.2), cy + 50, RED, 58);
    cap('THE SHIP TILTED.', win(t, 26.6, 28.4), cy + 50, '#fff', 56); cap('THE ROPE. TOO FAR.', win(t, 28.6, 30.6), cy + 50); cap('WAIT FOR IT.', win(t, 30.8, 32.75), cy + 50, RED, 62);
    cap('THE SEA TOOK THE SHIP.', win(t, 37.4, 39.5), cy + 50, '#fff', 46); cap('NOT HIM.', win(t, 38.0, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.3 * pulse(t, TSW[3], 0.25));
};
