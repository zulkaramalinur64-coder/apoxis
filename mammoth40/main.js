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
// ================= MAMMOTH GLACIER — 3 explorers, a glacier, an enraged mammoth. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const E1a = 40, E1b = 60, CR0 = 66, CR1 = 70, E2a = 77, E2b = 100, EDGE = 126.2, SEA = -40.5, ARX = 115;
const ss = u => u * u * (3 - 2 * u);
function gY(x) { if (x < E1a) return 0; if (x < E1b) return -12 * ss(prog(x, E1a, E1b)); if (x < CR0) return -12; if (x < CR1) return -44; if (x < E2a) return -12; if (x < E2b) return -12 - 14 * ss(prog(x, E2a, E2b)); if (x < EDGE) return -26; return -48; }
const slopeA = x => Math.atan2(gY(x + 0.6) - gY(x - 0.6), 1.2);
const HOLE = [26.9, -1.8];

// ---------- textures ----------
const snowTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#f2f6fb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = Math.random() * h, r = 40 + Math.random() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? 'rgba(170,195,225,.28)' : 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(150,175,210,.25)'; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + (Math.random() - 0.5) * 10, x + 60 + Math.random() * 60, y + (Math.random() - 0.5) * 8); g.stroke(); } speck(g, w, h, 30000, 0.12); }, [1, 1]);
const iceTex = TX(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dff2ff'); gr.addColorStop(0.5, '#8cc8ec'); gr.addColorStop(1, '#3a7ab0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6 + Math.random() * 30) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '30,80,130'},${0.08 + Math.random() * 0.2})`; g.fillRect(0, y, w, 2 + Math.random() * 7); } cracks(g, w, h, 40, 'rgba(240,250,255,.45)'); }, [1, 1]);
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2d6cc0'); gr.addColorStop(0.55, '#8cc0ec'); gr.addColorStop(0.8, '#cfe4f6'); gr.addColorStop(1, '#eaf3fb'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const furTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, l = 8 + Math.random() * 22; g.strokeStyle = `rgba(${Math.random() < 0.4 ? '140,95,55' : '30,18,10'},${0.25 + Math.random() * 0.5})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (Math.random() - 0.5) * 6, y + l / 2, x + (Math.random() - 0.5) * 8, y + l); g.stroke(); } }, [2, 2]);
const woodT = TX(256, 256, (g, w, h) => { g.fillStyle = '#7a5230'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(40,24,12,${Math.random() * 0.5})`; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, w * 2 / 3, y - 6, w, y + 3); g.stroke(); } });
const holeTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(4,14,26,1)'); gr.addColorStop(0.62, 'rgba(14,50,86,1)'); gr.addColorStop(0.8, 'rgba(110,170,215,.9)'); gr.addColorStop(1, 'rgba(240,248,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ---------- terrain ----------
const snowM = std(0xffffff, 0.85, 0, { map: snowTex, vertexColors: true, flatShading: true });
const sideY = z => z < -6 ? Math.min(7, Math.pow(-6 - z, 2) * 0.12) : z > 6 ? Math.min(7, Math.pow(z - 6, 2) * 0.12) : 0;
{ const xs = [], zs = []; for (let x = -40; x <= 132; x += 0.25) xs.push(x); for (let z = -40; z < -10; z += 2) zs.push(z); for (let z = -10; z <= 10; z += 0.5) zs.push(z); for (let z = 12; z <= 30; z += 2) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { let g0 = gY(x); if (g0 < -40 && x < EDGE && (z < -12 || z > 10)) g0 = -12; const deep = g0 < -40; let y = g0 + (deep || x > EDGE ? 0 : sideY(z)); const n = (rnd(Math.floor(x * 4) * 7.1 + j * 3.3) - 0.5) * (deep ? 0.8 : 0.07) + (deep ? 0 : 0.12 * Math.sin(x * 0.7 + z * 0.4) * Math.sin(z * 1.3));
    pos.push(x, y + n, z); uv.push(x / 7, z / 7); const k = 0.92 + 0.1 * rnd(i * 1.7 + j);
    const c = deep ? [0.2, 0.42, 0.68] : x > EDGE ? [0.15, 0.3, 0.45] : [0.93, 0.96, 1.0]; col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, snowM); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
const iceM = std(0xffffff, 0.25, 0.05, { map: iceTex, color: 0xcfeaff, flatShading: true, emissive: 0x10304a, emissiveIntensity: 0.4 });
const iceSolid = std(0xa8d8f4, 0.2, 0.1, { flatShading: true, emissive: 0x153a58, emissiveIntensity: 0.35 });
// crevasse walls (blue ice faces)
for (const x of [CR0, CR1]) bx(0.3, 31.5, 22, iceM, x + (x === CR0 ? 0.2 : -0.2), -28.4, -1, false);
// glacier front cliff + sea
bx(10, 24, 200, iceM, EDGE - 5.25, -26 - 12.7, 0, false);
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 1, 1), std(0x0f3c5e, 0.22, 0.25)); sea.rotation.x = -Math.PI / 2; sea.position.set(EDGE + 300, SEA, 0); sea.receiveShadow = true; scene.add(sea); }
// ice floes
const floeGeo = new THREE.CylinderGeometry(1, 1.08, 0.55, 9); const floeM = std(0xeaf4fc, 0.6, 0, { flatShading: true });
const FLOE = at(new THREE.Mesh(floeGeo, floeM), 133, SEA + 0.15, 0); FLOE.scale.set(2.4, 1, 2.1);
{ const L = []; for (let i = 0; i < 40; i++) { const x = EDGE + 4 + R(i + 700) * 110, z = -60 + R(i + 701) * 120; if (Math.hypot(x - 133, z) < 5) continue; L.push([x, SEA + 0.12, z, R(i) * 6, 0, 0, 0.8 + R(i + 702) * 2.6, 1]); } instance(floeGeo, floeM, L, true); }
// background mountains
{ const mm = std(0xe6edf6, 0.9, 0, { flatShading: true }), rk = std(0x5a6474, 0.95, 0, { flatShading: true });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28 + R(i) * 0.2; const r = 210 + R(i + 1) * 90; const x = 70 + Math.cos(a) * r, z = Math.sin(a) * r; if (x > 160 && Math.abs(z) < 140) continue; const h = 60 + R(i + 2) * 90;
    const c = at(new THREE.Mesh(new THREE.ConeGeometry(h * 0.75, h, 6 + (i % 3)), i % 3 ? mm : rk), x, -30 + h / 2, z, false); c.rotation.y = R(i + 3) * 3; } }
// starting ice ridge (seracs) — the middle breaks when the mammoth bursts through
const CHUNKS = [];
function chunk(geo, mat, p0, r0, o = {}) { const m = at(new THREE.Mesh(geo, mat), ...p0); m.rotation.set(...r0); CHUNKS.push({ m, p0, r0, fl: o.fl === undefined ? 0 : o.fl, ...o }); return m; }
const boxG = new THREE.BoxGeometry(1, 1, 1);
{ const L = []; for (let z = -24; z <= 24; z += 1.5) { if (Math.abs(z) < 3.2) continue; const h = 3.6 + R(z + 40) * 2.4; L.push([-11 + (R(z) - 0.5) * 1.2, h / 2 - 0.3, z, R(z + 1) * 0.6, (R(z + 2) - 0.5) * 0.25, (R(z + 3) - 0.5) * 0.2, 1, h, 1.6 + R(z + 4), 1.5]); }
  instance(boxG, iceM, L, true);
  for (let i = 0; i < 6; i++) { const z = -2.6 + i * 1.05, h = 3.8 + R(i + 50) * 1.6; const c = chunk(boxG, iceM, [-11 + (R(i) - 0.5) * 0.6, h / 2 - 0.3, z], [(R(i + 1) - 0.5) * 0.2, R(i + 2) * 0.5, 0]); c.scale.set(1.4, h, 1.1);
    Object.assign(CHUNKS[CHUNKS.length - 1], { tb: 4.32 + 0.03 * i, v: [5 + R(i + 3) * 4, 2.5 + R(i + 4) * 3, (z) * 1.4], w: [R(i + 5) * 4 - 2, R(i + 6) * 3, -2 - R(i + 7) * 3], fl: 0.5 }); } }
// scattered seracs and blocks along the route
{ const L = []; for (let i = 0; i < 70; i++) { const x = -30 + R(i + 100) * 150; const s = R(i + 101) < 0.5 ? -1 : 1; const z = s * (11 + R(i + 102) * 12); if (x > EDGE - 2) continue; if (x > CR0 - 2 && x < CR1 + 2) continue; const h = 1.2 + R(i + 103) * 4.5; L.push([x, gY(x) + sideY(z) + h / 2 - 0.4, z, R(i) * 3, (R(i + 104) - 0.5) * 0.3, (R(i + 105) - 0.5) * 0.3, 1, h, 1.2 + R(i + 106) * 2, 1 + R(i + 107) * 2]); }
  instance(boxG, iceM, L, true); }
// hidden crevasse hole (A)
const holeM = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false })); holeM.rotation.x = -Math.PI / 2; holeM.position.set(HOLE[0], 0.06, HOLE[1]); holeM.renderOrder = 2; scene.add(holeM);
// ice bridge over the crevasse: pieces
const BR = []; for (let i = 0; i < 7; i++) { const x0 = CR0 - 0.3 + i * 0.66; const m = at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.0 + 0.2 * Math.sin(i)), iceSolid), x0 + 0.33, -12.28 - 0.25 * Math.sin(Math.PI * (i + 0.5) / 7) * 0, 0); BR.push({ m, x: x0 + 0.33 }); }
{ for (let i = 0; i < 7; i++) { const c = cylBetween([CR0 - 0.3 + i * 0.66, -12.5, 0], [CR0 - 0.3 + i * 0.66, -13.6 - 0.8 * Math.sin(Math.PI * i / 6), 0.05], 0.12, 0.02, iceSolid, 6); BR[i].ic = c; c.userData.off = c.position.clone().sub(BR[i].m.position); } }
// the ice gate (arch) + gorge walls
const PILLAR = [-2.6, 2.6].map(z => at(new THREE.Mesh(new THREE.BoxGeometry(1.3, 6.6, 1.3), iceM), ARX, -26 + 3.1, z));
{ const L = []; for (let x = 108; x < 116.6; x += 1.3) for (const s of [-1, 1]) { const h = 6.8 + R(x * s) * 2.2; L.push([x, -26 + h / 2 - 0.4, s * (3.6 + R(x + s) * 0.8), R(x) * 0.4, 0, s * 0.06, 1, h, 1.6, 1.6 + R(x - s)]); } instance(boxG, iceM, L, true); }
// falling pieces: lintel, icicles, blocks — rest as a heap in the gate, then smashed by the mammoth at TBRK
const TCOL = 23.6, TBRK = 29.85;
{ const fall = (geo, mat, p0, r0, pr, rr, tf, sc) => { const m = chunk(geo, mat, p0, r0); if (sc) m.scale.set(...sc); const c = CHUNKS[CHUNKS.length - 1]; const i = CHUNKS.length;
    Object.assign(c, { tf, pr, rr, tb: TBRK + 0.04 * (i % 5), v: [4 + R(i) * 5, 2 + R(i + 1) * 4, (pr[2] >= 0 ? 1 : -1) * (1.5 + R(i + 2) * 3)], w: [R(i + 3) * 5 - 2.5, R(i + 4) * 4 - 2, R(i + 5) * 5 - 2.5], fl: -26 + 0.4 }); return m; };
  fall(boxG, iceM, [ARX, -26 + 6.95, 0], [0, 0, 0], [ARX + 0.2, -26 + 0.7, 0], [0.12, 0.25, 0.1], TCOL, [1.6, 1.3, 6.8]);
  const cone = new THREE.ConeGeometry(1, 1, 7);
  for (let i = 0; i < 5; i++) { const L = 2.2 + R(i + 60) * 1.1, r = 0.34 + R(i + 61) * 0.16, z = -2 + i;
    fall(cone, iceSolid, [ARX + (R(i + 62) - 0.5) * 0.5, -26 + 6.3 - L / 2, z], [Math.PI, 0, 0], [ARX - 0.4 + R(i + 63) * 1.2, -26 + 1.6 + R(i + 64) * 1.2, z * 0.9], [Math.PI / 2 + (R(i + 65) - 0.5) * 0.8, R(i + 66) * 3, (R(i + 67) - 0.5) * 1.2], TCOL + 0.05 + 0.07 * i, [r, L, r]); }
  for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 1.3; fall(boxG, iceM, [ARX + (R(i + 80) - 0.5) * 1.5, -26 + 8 + R(i + 81) * 2, z * 2.2], [R(i) * 0.5, R(i + 1), R(i + 2) * 0.5], [ARX + (R(i + 82) - 0.5) * 1.0, -26 + 2.6 + R(i + 83) * 1.4, z], [R(i + 84) * 1.2, R(i + 85) * 2, R(i + 86) * 1.2], TCOL + 0.25 + 0.1 * i, [1.3 + R(i + 87) * 0.6, 1.1 + R(i + 88) * 0.6, 1.4]); } }
function poseChunks(t) { for (const c of CHUNKS) { let p = c.p0.slice(), r = c.r0.slice();
    if (c.tf !== undefined && t > c.tf) { const d = Math.max(0.2, Math.sqrt(2 * Math.max(0.2, c.p0[1] - c.pr[1]) / 9.8)); const u = clamp((t - c.tf) / d); p = [lerp(c.p0[0], c.pr[0], u), lerp(c.p0[1], c.pr[1], u * u), lerp(c.p0[2], c.pr[2], u)]; r = [0, 1, 2].map(i => lerp(c.r0[i], c.rr[i], ease(u))); if (u >= 1) { p = c.pr.slice(); r = c.rr.slice(); } }
    if (c.tb !== undefined && t > c.tb) { const b = p; const s = t - c.tb; const tl = (c.v[1] + Math.sqrt(c.v[1] * c.v[1] + 2 * 9.8 * Math.max(0, b[1] - c.fl))) / 9.8; const ss_ = Math.min(s, tl); const slide = Math.max(0, s - tl);
      p = [b[0] + c.v[0] * ss_ + c.v[0] * 0.3 * (1 - Math.exp(-slide * 3)), Math.max(c.fl, b[1] + c.v[1] * ss_ - 4.9 * ss_ * ss_), b[2] + c.v[2] * ss_ + c.v[2] * 0.3 * (1 - Math.exp(-slide * 3))]; r = r.map((v, i) => v + c.w[i] * ss_); }
    c.m.position.set(...p); c.m.rotation.set(...r); } }

// ---------- props ----------
const metalM = MET(0x8a8e94, 0.4, 0.8);
const SHIELD = new THREE.Group(); scene.add(SHIELD); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.07, 20), std(0xffffff, 0.8, 0, { map: woodT })); d.castShadow = true; SHIELD.add(d); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 6, 24), metalM); rim.rotation.x = Math.PI / 2; SHIELD.add(rim); const boss = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 6, 0, 6.28, 0, 1.5), metalM); boss.position.y = 0.03; SHIELD.add(boss); }
const SLED = new THREE.Group(); scene.add(SLED); { const wm = std(0xffffff, 0.8, 0, { map: woodT }); const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.8), wm); deck.position.y = 0.32; deck.castShadow = true; SLED.add(deck);
  for (const s of [-1, 1]) { const run = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.08), wm); run.position.set(-0.05, 0.03, s * 0.36); SLED.add(run); const tip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 5, 10, Math.PI / 2), wm); tip.position.set(1.0, 0.25, s * 0.36); tip.rotation.z = -Math.PI / 2; SLED.add(tip);
    for (const x of [-0.7, 0, 0.7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), wm); p.position.set(x, 0.17, s * 0.36); SLED.add(p); } }
  const fur = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), std(0xffffff, 0.95, 0, { map: furTex, color: 0xc8a070, flatShading: true })); fur.scale.set(0.55, 0.22, 0.42); fur.position.set(-0.55, 0.44, 0); SLED.add(fur); const fur2 = fur.clone(); fur2.scale.set(0.9, 0.08, 0.45); fur2.position.set(0.15, 0.38, 0); SLED.add(fur2); }
const TUSK = new THREE.Group(); scene.add(TUSK); const ivory = std(0xeadfc4, 0.45, 0.05);
{ const pts = [[0, 0, 0], [0.5, 0.1, 0], [1.0, 0.28, 0], [1.5, 0.55, 0], [1.9, 0.9, 0], [2.15, 1.3, 0]]; for (let i = 0; i < pts.length - 1; i++) cylBetween(pts[i], pts[i + 1], 0.13 - i * 0.022, 0.13 - (i + 1) * 0.022 + 0.004, ivory, 8, TUSK); }
// ================= MAMMOTH =================
const furM = std(0xffffff, 0.95, 0, { map: furTex, flatShading: true }), furD = std(0xffffff, 0.95, 0, { map: furTex, color: 0x9a8070, flatShading: true }), skinM = std(0x3a2a20, 0.8);
const MM = (() => { const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat, det = 2) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, det), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  blob(body, 2.9, 1.75, 1.75, -0.3, 0, 0, furM); blob(body, 1.7, 1.75, 1.6, 1.15, 0.55, 0, furM); blob(body, 1.2, 1.0, 1.0, 1.4, 1.5, 0, furM, 1); blob(body, 1.6, 1.45, 1.55, -2.2, -0.1, 0, furM);
  // fur skirt
  const cone = new THREE.ConeGeometry(1, 1, 5); for (let i = 0; i < 64; i++) { const a = i / 64 * 6.28; const m = new THREE.Mesh(cone, i % 3 ? furM : furD); const L = 0.8 + R(i + 9) * 0.7; m.scale.set(0.22, L, 0.22); m.rotation.set(0, 0, Math.PI + (R(i) - 0.5) * 0.3); m.position.set(-0.4 + Math.cos(a) * 2.7, -1.15 - L / 2 + 0.3, Math.sin(a) * 1.55); m.castShadow = true; body.add(m); }
  const tail = new THREE.Group(); tail.position.set(-3.6, 0.3, 0); body.add(tail); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.1, 6), furD); s.position.y = -0.5; tail.add(s); const tuft = blob(tail, 0.14, 0.3, 0.14, 0, -1.1, 0, furD, 1); }
  const head = new THREE.Group(); head.position.set(2.9, 0.9, 0); body.add(head);
  blob(head, 1.15, 1.25, 1.0, 0, 0, 0, furM); blob(head, 0.8, 0.9, 0.75, 0.15, 0.9, 0, furM, 1); blob(head, 0.7, 0.75, 0.62, 0.75, -0.35, 0, skinM, 1);
  const ears = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(-0.2, 0.2, s * 0.9); head.add(e); blob(e, 0.35, 0.5, 0.1, 0, 0, s * 0.05, furD, 1); ears.push(e); }
  for (const s of [-1, 1]) { blob(head, 0.11, 0.11, 0.08, 0.72, 0.22, s * 0.62, std(0x0a0606, 0.3), 1); const gl = blob(head, 0.05, 0.05, 0.05, 0.79, 0.25, s * 0.64, std(0xff5030, 0.3, 0, { emissive: 0xff3010, emissiveIntensity: 2 }), 1); }
  for (const s of [-1, 1]) { const pts = [[0.7, -0.75, s * 0.42], [1.4, -1.55, s * 0.72], [2.4, -1.85, s * 0.9], [3.3, -1.3, s * 0.75], [3.75, -0.35, s * 0.42], [3.65, 0.35, s * 0.1]]; for (let i = 0; i < pts.length - 1; i++) cylBetween(pts[i], pts[i + 1], 0.19 - i * 0.033, 0.19 - (i + 1) * 0.033 + 0.01, ivory, 8, head); }
  const trunk = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3 - i * 0.018, 0.32 - i * 0.018, 1, 8), i % 2 ? skinM : std(0x47332a, 0.8)); m.castShadow = true; scene.add(m); trunk.push(m); }
  const seg = (r0, r1, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 8), mat); m.castShadow = true; scene.add(m); return m; };
  const legs = []; for (const [i, hx] of [[0, 1.6], [1, -1.9]]) for (const s of [-1, 1]) { const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.34, 10), skinM); foot.castShadow = true; scene.add(foot);
    legs.push({ i, s, front: i === 0, hip: new THREE.Vector3(hx, -0.9, s * 0.85), up: seg(0.62, 0.5, furM), lo: seg(0.5, 0.42, furD), foot, kn: (() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), furM); scene.add(m); return m; })() }); }
  return { root, body, head, ears, trunk, legs, tail }; })();
const ML1 = 1.5, ML2 = 1.45, MH = 3.35;
const MLEGS = MM.legs.map(L => ({ ox: L.hip.x, oz: L.s * 0.85, ph: [[0.25, 0.75], [0, 0.5]][L.i][L.s > 0 ? 1 : 0] }));
// rams against the ice heap
const RAMS = [25.0, 26.5, 27.9, 29.2];
const ramOff = t => { let o = 0; for (const r of RAMS) { if (t > r - 0.6 && t < r) o += -0.9 * ease(prog(t, r - 0.6, r)); else if (t >= r && t < r + 0.15) o += lerp(-0.9, 0.25, prog(t, r, r + 0.15)); else if (t >= r + 0.15 && t < r + 0.7) o += lerp(0.25, 0, prog(t, r + 0.15, r + 0.7)); } return o; };
const MK = [[0, -30], [4.0, -14], [4.35, -11.6], [5.0, -10.2], [5.8, -6.5], [11.0, 30.0], [13.4, 47], [15.9, 63.8], [16.8, 72.2], [21.0, 96], [23.0, 107.2], [24.25, 111.2], [29.8, 111.2], [30.4, 113.8], [31.4, 115.6], [32.6, 120.2], [33.6, 123.5], [34.4, 124.1], [40.5, 124.1]];
const MBX = smoothTable(t => kf(MK, t, 1), 12);
const mBody = t => ({ x: tb(MBX, t) + (t > 24.3 && t < 29.9 ? ramOff(t) : 0), z: 0, ry: 0 });
const MG = makeGait(mBody, MLEGS, 2.5, 0.38);
const mGround = x => { const g = gY(x); return g < -40 ? -12 : x > EDGE ? -26 : g; };
const MJ = [15.9, 16.8];
function mState(t) { let rear = 0, trumpet = 0, ram = 0;
  rear = win(t, 4.35, 5.1, 0.25) * 1 + win(t, 34.7, 36.4, 0.3) * 0.8 + win(t, 29.75, 30.3, 0.15) * 0.5;
  trumpet = win(t, 4.35, 5.2, 0.2) + win(t, 34.7, 36.6, 0.3) + win(t, 23.6, 24.2, 0.15) * 0.7 + win(t, 29.7, 30.4, 0.15);
  if (t > 24.3 && t < 29.9) for (const r of RAMS) ram = Math.max(ram, win(t, r - 0.05, r + 0.45, 0.12));
  const brake = win(t, 33.4, 34.6, 0.2);
  return { rear, trumpet, ram, brake }; }
function poseMammoth(t) { const b = mBody(t); const st = mState(t);
  const gA = mGround(b.x + 1.6), gB = mGround(b.x - 1.9); let y = (gA + gB) / 2 + MH; let pitch = Math.atan2(gA - gB, 3.5) * 0.9; const spd = clamp(tb(MG.SP, t) / 5);
  y += 0.18 * Math.abs(Math.sin(tb(MG.D, t) / 2.5 * Math.PI * 2)) * spd;
  let jumpU = -1; if (t > MJ[0] && t < MJ[1]) { jumpU = prog(t, MJ[0], MJ[1]); y = -12 + MH + 2.2 * 4 * jumpU * (1 - jumpU); pitch = 0.25 * Math.cos(Math.PI * jumpU); }
  y += 0.55 * st.rear; pitch += 0.38 * st.rear - 0.12 * st.ram + 0.1 * st.brake;
  MM.root.position.set(b.x, y, b.z); MM.body.rotation.set(0.03 * Math.sin(t * 5) * spd, 0, pitch);
  MM.head.rotation.set(0, 0.08 * Math.sin(t * 1.3), -0.25 * st.ram + 0.2 * st.trumpet - 0.08 * spd);
  MM.ears.forEach((e, i) => e.rotation.y = (i ? -1 : 1) * (0.2 + 0.35 * Math.max(0, Math.sin(t * 4 + i)) + 0.6 * st.trumpet));
  MM.tail.rotation.z = 0.3 * Math.sin(t * 5);
  MM.root.updateMatrixWorld(true);
  // trunk
  { const k = st.trumpet; let a = lerp(-1.42, 0.95, k) + (1 - k) * 0.25 * Math.sin(t * 7) * spd + 0.35 * st.ram * 0; const bend = lerp(0.065, 0.14, k); let p = new THREE.Vector2(0.95, -0.6); let prevW = MM.head.localToWorld(new THREE.Vector3(p.x, p.y, 0));
    MM.trunk.forEach((m, i) => { a += bend + 0.06 * Math.sin(t * 3 + i * 0.6) * (1 - k * 0.5); p = p.clone().add(new THREE.Vector2(Math.cos(a), Math.sin(a)).multiplyScalar(0.29)); const w = MM.head.localToWorld(new THREE.Vector3(p.x, p.y, 0.05 * Math.sin(t * 2 + i * 0.3))); place(m, prevW, w); m.scale.y += 0.04; prevW = w; }); }
  // legs
  MM.legs.forEach((L, k) => { const hip = MM.body.localToWorld(L.hip.clone()); const f = MG.foot(t, k); let ft = new THREE.Vector3(f.x, mGround(f.x) + 0.17 + 0.75 * f.lift, f.z);
    if (jumpU >= 0) { const tuck = MM.body.localToWorld(new THREE.Vector3(L.hip.x + (L.front ? 0.7 : -0.6), L.hip.y - 2.1, L.hip.z)); ft.lerp(tuck, Math.sin(Math.PI * jumpU) * 0.9 + 0.1); }
    if (st.rear > 0 && L.front) { const up = MM.body.localToWorld(new THREE.Vector3(L.hip.x + 1.0, L.hip.y - 1.6 + 0.3 * Math.sin(t * 9 + k), L.hip.z)); ft.lerp(up, st.rear); }
    if (st.brake > 0 && L.front) { ft.x = Math.min(ft.x, EDGE - 0.4); }
    const kn = new THREE.Vector3(); const e = ik2(hip, ft, ML1, ML2, new THREE.Vector3(L.front ? 0.3 : 1, 0, 0), kn);
    place(L.up, hip, kn); place(L.lo, kn, e); L.kn.position.copy(kn); L.foot.position.set(e.x, e.y - 0.05, e.z); L.foot.rotation.set(0, 0, 0); });
  return b; }

// ---------- lights ----------
scene.background = skyTex; scene.fog = new THREE.FogExp2(0xcfe2f2, 0.0045);
const hemi = new THREE.HemisphereLight(0xd8ecff, 0x8a96a8, 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 120 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 0.95;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'cap', tag: 'FELL IN', bulk: 0.1 }, { acc: 'hair', tag: 'TOO SLIPPERY', bulk: 0.06 }]);

// ---------- timeline ----------
const V = 6.2, X0 = -2 + 1.1 * 3.2;
const walkX = t => -2 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TSH = [11.0, 11.3, 14.0];                    // grab shield, slide, step off
const SLK = [[11.3, 40], [12.4, 48], [13.3, 58], [14.0, 64.5]];
const SLX = smoothTable(t => kf(SLK, t, 1), 8);
const TBR = [14.0, 14.3, 14.72, 15.22, 15.38];      // run, bridge, jump, land, recover
const TSL = [15.38, 16.0, 16.5, 16.7, 21.0];        // run to sled, push, hop on, ride, stop
const SDK = [[15.0, 76.2], [16.0, 76.2], [16.5, 78.4], [17.6, 83], [18.6, 91], [19.6, 101], [20.4, 108], [21.0, 112.2], [21.4, 112.7], [41, 112.7]];
const SDX = smoothTable(t => kf(SDK, t, 1), 6);
const TTU = [21.2, 21.45, 22.05, 22.35, 22.6, TCOL];  // hop off, run, pick up, step, pry, collapse
const runE = t => 117 + V * (t - 23.9);
const XE = EDGE - 0.35, TSK = 25.35;
const TJ = [33.0, 33.25, 34.45];
function survivors(t) { return 3 - (t > 8.4) - (t > 10.0); }
const tuskTip = new THREE.Vector3(ARX + 0.7, -26 + 1.45, 2.0);
const floeAt = t => { const s = Math.max(0, t - TJ[2]); return [133 + 0.55 * s + 0.05 * s * s, SEA + 0.15 + 0.05 * Math.sin(t * 1.6) - 0.12 * pulse(t, TJ[2], 0.5), 0.35 * s]; };

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t); poseChunks(t);
  const b = poseMammoth(t);
  // hole
  holeM.visible = t > 9.55; holeM.scale.setScalar(0.25 + 0.75 * easeOut(prog(t, 9.55, 9.75)));
  // bridge collapse: pieces behind the hero fall after he passes; the last ones go before he gets there (he jumps)
  BR.forEach((p, i) => { const tf = p.x > 68.3 ? 14.62 + 0.04 * (i - 4) : lerp(TBR[1], TBR[2], prog(p.x, CR0, 68.4)) + 0.22; const s = Math.max(0, t - tf); const shake = t > TBR[1] && s === 0 ? 0.02 * Math.sin(t * 60 + i) : 0;
    p.m.position.set(p.x + shake, -12.28 - 4.9 * s * s, 0.05 * s * (i % 2 ? 1 : -1)); p.m.rotation.set(s * (i % 2 ? 2 : -2), 0, s * (i - 3) * 0.8); p.ic.position.copy(p.m.position).add(p.ic.userData.off); p.ic.visible = p.m.position.y > -30; p.m.visible = p.m.position.y > -30; });
  // shield
  { if (t < TSH[0]) { SHIELD.position.set(38.6, 0.04, 0.3); SHIELD.rotation.set(0, 0, 0.08); }
    else if (t < TSH[2] + 0.2) { hero.root.updateMatrixWorld(true); const x = t < TSH[1] ? lerp(38.6, 40.2, prog(t, TSH[0], TSH[1])) : tb(SLX, Math.min(t, TSH[2])); SHIELD.position.set(x, gY(x) + 0.05 + (t < TSH[1] ? 0.4 * Math.sin(Math.PI * prog(t, TSH[0], TSH[1])) : 0), 0); SHIELD.rotation.set(0, 0, slopeA(x)); }
    else { const s = t - TSH[2] - 0.2; SHIELD.position.set(64.6 + Math.min(1.4, s * 3), -12 + 0.04, 0.3); SHIELD.rotation.set(0, s * 2, 0); } }
  // sled
  { const x = tb(SDX, t); SLED.position.set(x, gY(x), 0); SLED.rotation.set(0, 0, slopeA(x)); }
  // tusk: lies on the snow, then carried, then jammed in the pillar crack as a lever
  { const prU = prog(t, TTU[4], TCOL);
    if (t < TTU[2] + 0.15) { TUSK.position.set(117.2, -26 + 0.1, 0.9); TUSK.rotation.set(0, 0.6, -0.42); }
    else if (t < TCOL + 0.1) { hero.root.updateMatrixWorld(true); hero.arms.L.hand.getWorldPosition(V3); hero.arms.R.hand.getWorldPosition(V4); const hand = V3.clone().add(V4).multiplyScalar(0.5);
      const tip = t < TTU[4] ? hand.clone().add(new THREE.Vector3(-1.4, 0.6, 1.0)).lerp(tuskTip, prog(t, TTU[3], TTU[4])) : tuskTip; const d = tip.clone().sub(hand); TUSK.position.copy(hand); TUSK.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0.6, 0).normalize(), d.normalize()); }
    else { const s = t - TCOL - 0.1; TUSK.position.set(116.6, Math.max(-26 + 0.12, -26 + 1.0 - 4.9 * s * s), 1.0); TUSK.rotation.set(0, 0.9, -0.5 + Math.min(1, s * 3) * 0.1); }
    PILLAR[1].rotation.set(-0.05 * prU - 0.12 * prog(t, TCOL, TCOL + 0.4), 0, 0.03 * Math.sin(t * 40) * prU * (t < TCOL ? 1 : 0)); }
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z; const fl = floeAt(t);
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5.2, 1.7, 3.6], look: [x - 1.5, 1.1, 0], fov: 54 }; }
  else if (t < 4.2) { const x = walkX(t); cam = { cp: [x + 3.4, 1.15, 2.4], look: [-10, 2.6 + 0.4 * prog(t, 2.4, 4.2), -0.3], fov: 56 }; }
  else if (t < D1) cam = { cp: [-0.5, 1.3, 6.2], look: [-9.5, 3.6, 0], fov: 64 };
  else if (t < 7.8) cam = { cp: [hx + 5.5, 2.1, 5.8], look: [hx - 4.5, 2.0, 0], fov: 58 };
  else if (t < 9.4) cam = { cp: [22.5, 1.9, 8.4], look: [16.0, 0.7, 2.4], fov: 60 };
  else if (t < 10.9) cam = { cp: [31.4, 2.1, 3.0], look: [26.6, 0.2, -1.6], fov: 56 };
  else if (t < 11.5) cam = { cp: [hx + 3.4, 1.4, 3.6], look: [hx - 0.8, 0.7, 0], fov: 58 };
  else if (t < TSH[2]) cam = { cp: [hx - 2.5, gY(hx) + 3.0, 8.2], look: [hx + 2.0, gY(hx + 2) + 0.4, 0], fov: 60 };
  else if (t < 15.5) cam = { cp: [68.4, -11.4, 8.6], look: [68.6, -12.5, 0], fov: 60 };
  else if (t < 16.9) cam = { cp: [75.5, -10.6, 6.4], look: [67.5, -9.8, 0], fov: 62 };
  else if (t < 20.0) { const sx = tb(SDX, t); cam = { cp: [sx + 6.5, gY(sx + 6.5) + 1.8, 2.6], look: [sx - 2.5, gY(sx - 2.5) + 1.0, 0], fov: 60 }; }
  else if (t < TTU[4]) cam = { cp: [120.2, -24.3, 4.4], look: [114.5, -24.6, 0], fov: 60 };
  else if (t < TCOL) cam = { cp: [120.0, -24.7, 4.9], look: [115.8, -23.7, 1.0], fov: 60 };
  else if (t < 25.0) cam = { cp: [122.0, -23.8, 7.2], look: [113.5, -23.6, 0], fov: 60 };
  else if (t < 26.1) cam = { cp: [hx - 3.4, -24.4, 1.8], look: [hx + 6, -27.5, 0], fov: 60 };
  else if (t < 28.2) cam = { cp: [130.6, -29.5, 4.6], look: [125.6, -25.2, 0], fov: 58 };
  else if (t < 29.8) cam = { cp: [125.4, -24.3, 1.6], look: [113.5, -23.2, 0], fov: 56 };
  else if (t < 31.3) cam = { cp: [122.0, -24.4, 6.4], look: [114.5, -23.4, 0], fov: 62 };
  else if (t < 32.78) cam = { cp: [hx + 4.6, -24.1, 2.0], look: [118, -23.6, -0.4], fov: 60 };
  else if (t < TJ[2]) cam = { cp: [134.5, -38.6, 13.5], look: [128.5, -31.5, 0], fov: 64 };
  else if (t < 36.4) cam = { cp: [fl[0] + 7, SEA + 2.2, fl[2] + 6], look: [fl[0] - 4, SEA + 6.5, fl[2] - 1], fov: 62 };
  else cam = { cp: [fl[0] + 6.5, SEA + 2.0, fl[2] + 4.2], look: [fl[0] - 4, SEA + 5.8, fl[2] - 1], fov: 60 };
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] - 14, cam.look[1] + 24, cam.look[2] + 12);
  return cam;
}

const PRY = u => ({ lean: 0.45 + 0.25 * u, head: -0.15, L: [0.45, -0.3, 0.16], R: [-0.25, -0.1, 0.16], aL: [lerp(1.35, 0.75, u), 0.25, 0.25, 0], aR: [lerp(1.35, 0.75, u), 0.25, 0.25, 0] });
const SCOOP = { lean: 0.95, head: -0.5, py: -0.2, L: [1.1, -1.3, 0.2], R: [0.5, -0.9, 0.2], aL: [0.4, 0.2, 0.2, 0], aR: [0.4, 0.2, 0.2, 0] };
const FALLP = { lean: 0, head: -0.4, L: [0.4, -0.6, 0.12], R: [-0.1, -0.3, 0.12], aL: [2.8, 0.5, 0.3, 0], aR: [2.7, 0.6, 0.3, 0] };

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.35, 3.75)); const f = [Math.cos(Math.PI * turn), 0, Math.sin(Math.PI * turn) * 0.3]; runAt(hero, x, z0, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.45)) : breathe(LOOKBACK, t), f); return; }
  if (t < TSH[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z0, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TSH[1]) { const u = prog(t, TSH[0], TSH[1]); const x = lerp(runX(TSH[0]), 40.2, u); runAt(hero, x, 0, mixPose(JUMP, SURF(t), u), [1, 0, 0], gY(x) + 0.5 * Math.sin(Math.PI * u) + 0.08 * u); return; }
  if (t < TSH[2]) { const x = tb(SLX, t); const p = SURF(t); p.lean = 0.15 + 0.15 * Math.sin(t * 3); runAt(hero, x, 0, p, [1, 0, 0.08 * Math.sin(t * 2.5)], gY(x) + 0.09); return; }
  if (t < TBR[1]) { const u = prog(t, TBR[0], TBR[1]); const x = lerp(64.5, 66.3, u); runAt(hero, x, 0, mixPose(CROUCHJ, runPose(x * Math.PI / 1.15), clamp(u * 3)), [1, 0, 0], -12); return; }
  if (t < TBR[2]) { const x = lerp(66.3, 68.5, prog(t, TBR[1], TBR[2])); runAt(hero, x, 0, runPose(x * Math.PI / 1.1), [1, 0, 0], -12 + 0.27); return; }
  if (t < TBR[3]) { const u = prog(t, TBR[2], TBR[3]); runAt(hero, lerp(68.5, 71.2, u), 0, mixPose(JUMP, TUCK, Math.sin(Math.PI * u) * 0.6), [1, 0, 0], arcY(t, TBR[2], TBR[3], -12 + 0.27, -12, 0.9)); return; }
  if (t < TBR[4]) { runAt(hero, 71.2, 0, CROUCHJ, [1, 0, 0], -12); return; }
  if (t < TSL[1]) { const x = lerp(71.2, 75.3, prog(t, TBR[4], TSL[1])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0], -12); return; }
  if (t < TSL[2]) { const sx = tb(SDX, t); const x = sx - 1.15; const p = runPose(x * Math.PI / 0.9); p.lean = 0.55; p.aL = [1.45, 0.2, 0.3, 0]; p.aR = [1.45, 0.2, 0.3, 0]; runAt(hero, x, 0, p, [1, 0, 0], gY(x)); return; }
  if (t < TSL[3]) { const u = prog(t, TSL[2], TSL[3]); const sx = tb(SDX, t); const x = lerp(tb(SDX, TSL[2]) - 1.15, sx - 0.25, u); runAt(hero, x, 0, mixPose(JUMP, SLED_P(t), u), [1, 0, 0], lerp(gY(x), gY(sx) + 0.36, u) + 0.4 * Math.sin(Math.PI * u)); return; }
  if (t < TTU[0]) { const sx = tb(SDX, t); const a = slopeA(sx); const x = sx - 0.25 * Math.cos(a); runAt(hero, x, 0, SLED_P(t), [Math.cos(a), Math.sin(a) * 0.5, 0], gY(sx) + 0.36); return; }
  if (t < TTU[1]) { const u = prog(t, TTU[0], TTU[1]); const x = lerp(112.45, 113.2, u); runAt(hero, x, 0, mixPose(SLED_P(t), CROUCHJ, u), [1, 0, 0], -26 + 0.36 * (1 - u) + 0.3 * Math.sin(Math.PI * u)); return; }
  if (t < TTU[2]) { const x = lerp(113.2, 116.9, prog(t, TTU[1], TTU[2])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [1, 0, 0.05], -26); return; }
  if (t < TTU[3]) { const u = prog(t, TTU[2], TTU[3]); runAt(hero, 116.9 + 0.2 * u, 0.15 * u, mixPose(SCOOP, LOOKBACK, prog(u, 0.6, 1)), [1, 0, 0.3], -26); return; }
  if (t < TTU[4]) { const u = ease(prog(t, TTU[3], TTU[4])); const f = [lerp(1, -0.75, u), 0, lerp(0.3, 0.66, u)]; runAt(hero, lerp(117.1, 117.0, u), lerp(0.15, 0.75, u), mixPose(LOOKBACK, PRY(0), u), f, -26); return; }
  if (t < TCOL + 0.05) { const u = prog(t, TTU[4], TCOL); const p = PRY(u); p.lean += 0.04 * Math.sin(t * 35); runAt(hero, 117.0, 0.75, p, [-0.75, 0, 0.66], -26); return; }
  if (t < 23.9) { const u = prog(t, TCOL, 23.9); runAt(hero, 117.0 + 0.6 * easeOut(u), 0.75 - 0.3 * u, mixPose(SHOCK, LOOKBACK, prog(u, 0.6, 1)), [lerp(-0.75, 1, ease(prog(u, 0.5, 1))), 0, 0.3], -26); return; }
  if (t < TSK) { const x = runE(t) + 0.6; runAt(hero, x, lerp(0.45, 0, prog(t, 23.9, 24.6)), runPose(x * Math.PI / 1.15), [1, 0, 0], -26); return; }
  if (t < 26.2) { const x = Math.min(XE, runE(TSK) + 0.6 + 2.0 * easeOut(prog(t, TSK, 25.7))); runAt(hero, x, 0, mixPose(SKID, EDGE_LOOK(t), prog(t, 25.7, 26.1)), [1, 0, 0], -26); return; }
  if (t < 28.0) { runAt(hero, XE, 0, EDGE_LOOK(t), [1, 0, 0.1], -26); return; }
  if (t < 32.4) { const turn = ease(prog(t, 28.0, 28.4)); const p = t > 29.8 && t < 30.6 ? mixPose(BACKED(t), SHOCK, win(t, 29.8, 30.6, 0.15)) : BACKED(t); runAt(hero, XE - 0.4 * ease(prog(t, 28.0, 28.5)) + 0.25 * ease(prog(t, 30.4, 31.2)), 0, p, [Math.cos(Math.PI * turn * 0.92), 0, 0.4 * Math.sin(Math.PI * turn)], -26); return; }
  if (t < TJ[0]) { const turn = ease(prog(t, 32.4, 32.65)); runAt(hero, XE - 0.15 - 0.8 * ease(prog(t, 32.4, 32.9)), 0, mixPose(BACKED(t), CROUCHJ, prog(t, 32.5, 32.9)), [Math.cos(Math.PI * 0.92 * (1 - turn)), 0, 0.4 * Math.sin(Math.PI * (1 - turn))], -26); return; }
  if (t < TJ[1]) { const x = lerp(XE - 0.95, XE + 0.3, prog(t, TJ[0], TJ[1])); runAt(hero, x, 0, runPose(x * Math.PI / 1.0), [1, 0, 0], -26); return; }
  const fl = floeAt(t);
  if (t < TJ[2]) { const u = prog(t, TJ[1], TJ[2]); runAt(hero, lerp(XE + 0.3, fl[0] - 0.3, u), lerp(0, fl[2], u), mixPose(mixPose(JUMP, FLY(0.5), clamp(u * 2)), CROUCHJ, prog(u, 0.85, 1)), [1, 0, 0], arcY(t, TJ[1], TJ[2], -26, fl[1] + 0.27, 1.6)); return; }
  if (t < 35.0) { runAt(hero, fl[0] - 0.3, fl[2], mixPose(CROUCHJ, LOOKBACK, prog(t, 34.75, 35.0)), [1, 0, 0], fl[1] + 0.27); return; }
  if (t < 35.7) { const u = ease(prog(t, 35.0, 35.7)); runAt(hero, fl[0] - 0.3, fl[2], LOOKBACK, [Math.cos(Math.PI * u), 0, 0.35 * Math.sin(Math.PI * u)], fl[1] + 0.27); return; }
  runAt(hero, fl[0] - 0.3, fl[2], t < 36.3 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 36.3, 36.8)), [-0.92, 0, 0.4], fl[1] + 0.27);
}

function crewAt(t) {
  const OFF = { A: [-1.0, -1.3], B: [-0.6, 1.2] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.3 + 0.08 * ox, 3.7 + 0.08 * ox)); runAt(c, x, oz, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.5)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, HOLE[1], prog(t, 7, 9.2));
      if (t < 9.55) { const x = Math.min(HOLE[0], runX(t, ox, 0.97)); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      if (t < 10.15) { const u = prog(t, 9.55, 10.1); runAt(c, HOLE[0] + 0.2 * u, HOLE[1], mixPose(runPose(1), FALLP, clamp(u * 4)), [1, 0, 0], -3.2 * u * u - 0.25 * u); c.clipY = 0.04; c.grey = prog(t, 9.6, 9.9); continue; }
      tagFx(c, t, 10.1, 11.6, HOLE[0], 1.4, HOLE[1]); continue; }
    if (key === 'B') { const oz2 = lerp(oz, 2.4, prog(t, 5, 7));
      if (t < 6.8) { const x = runX(t, ox, 0.95); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2), f0); continue; }
      const x0 = runX(6.8, ox, 0.95); const slideX = t2 => x0 + 4.2 * (1 - Math.exp(-(t2 - 6.8) * 1.4)); const x = slideX(Math.min(t, 9)); const z = lerp(oz2, 3.6, prog(t, 6.8, 8.4));
      if (t < 7.35) { const p = BALANCE(t * 1.8); p.L = [0.7 * Math.sin(t * 19), -0.2, 0.3]; p.R = [-0.6 * Math.sin(t * 19), -0.2, 0.3]; runAt(c, x, z, p, [1, 0, 0.3 * Math.sin(t * 9)]); continue; }
      if (t < 7.9) { runAt(c, x, z, mixPose(BALANCE(t), SLIDE, prog(t, 7.35, 7.5)), [1, 0, 0], -0.25 * prog(t, 7.35, 7.5)); continue; }
      if (t < 8.3) { runAt(c, x, z, CLIMB(prog(t, 7.9, 8.3)), [1, 0, 0.2]); continue; }
      if (t < 8.45) { const p = BALANCE(t * 2.5); p.L = [0.9, -0.1, 0.35]; runAt(c, x, z, p, [1, 0, -0.3]); continue; }
      const u = prog(t, 8.45, 8.7); pelAt(c, [x + 0.6 * u, lerp(0.95, 0.2, u * u), z], u < 1 ? mixPose(BALANCE(t), PRONE, u) : PRONE, [lerp(1, 0, u), -u, 0], [u, 1 - u, 0]); c.grey = prog(t, 8.5, 8.9);
      if (t > 8.8 && t < 10.6) c.tag = c.tagTxt; continue; }
  }
}

// ---------- mammoth meter icon ----------
const mIcon = col => { octx.beginPath(); octx.ellipse(0, -2, 13, 8, 0, 0, 7); octx.fill(); octx.beginPath(); octx.arc(11, -5, 6, 0, 7); octx.fill(); octx.lineWidth = 3; octx.beginPath(); octx.moveTo(15, -2); octx.quadraticCurveTo(20, 4, 17, 10); octx.stroke(); octx.fillRect(-10, 2, 4, 9); octx.fillRect(6, 2, 4, 9); };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#ffffff', '#dff0ff', 40, 50]);
  const b = mBody(t); const dc = Math.hypot(cam.cp[0] - b.x, cam.cp[1] - (gY(b.x) + 3)); const stomp = t > 4 && t < 34.6 ? clamp(tb(MG.SP, t) / 6) * clamp(1 - dc / 30) : 0;
  let shk = 0.06 * stomp * Math.abs(Math.sin(tb(MG.D, t) / 2.5 * Math.PI * 2)) + 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.18 * pulse(t, 4.33, 0.3) + 0.04 * (t > 1.5 && t < 4.3 ? Math.abs(Math.sin(t * 4.4)) : 0)
    + 0.12 * pulse(t, TCOL + 0.4, 0.3) + RAMS.reduce((s, r) => s + 0.1 * pulse(t, r + 0.05, 0.25), 0) + 0.14 * pulse(t, TBRK, 0.3) + 0.06 * pulse(t, MJ[1], 0.2);
  // fx
  if (t > 4.3 && t < 6) { fx.push(['debris', -11, 2.0, 0, 4.33, 40, 1.3, ['#e8f4ff', '#a8d4f0', '#ffffff', '#7ab0d8']]); fx.push(['dust', -11, 0, 0, 4.33, 2.2, '235,245,255']); }
  if (t > 1.6 && t < 4.3) fx.push(['debris', -11, 4.4, 0, 1.6 + Math.floor((t - 1.6) / 0.9) * 0.9, 6, 0.4, ['#ffffff', '#dff0ff']]);
  if (t > 9.55 && t < 11) { fx.push(['dust', HOLE[0], 0, HOLE[1], 9.55, 0.7, '240,248,255']); fx.push(['debris', HOLE[0], 0.2, HOLE[1], 9.55, 16, 0.5, ['#ffffff', '#cfe6f8']]); }
  if (t > 7.35 && t < 9) fx.push(['dust', runX(6.8, -0.6, 0.95) + 3, 0, 3.2, 7.4, 0.5, '240,248,255']);
  if (t > TSH[1] && t < TSH[2]) { const x = tb(SLX, t); for (let k = 0; k < 3; k++) fx.push(['dust', x - 0.4, gY(x - 0.4), 0, t - 0.25 * k - 0.05, 0.35, '245,250,255']); }
  if (t > TSL[3] && t < TTU[0]) { const x = tb(SDX, t); for (let k = 0; k < 3; k++) fx.push(['dust', x - 0.8, gY(x - 0.8), 0, t - 0.25 * k - 0.05, 0.4, '245,250,255']); }
  if (t > 14.6 && t < 16.5) fx.push(['debris', 68.8, -12.3, 0, 14.65, 18, 0.5, ['#cfeaff', '#ffffff', '#8cc8ec']]);
  if (t > MJ[1] && t < MJ[1] + 1.6) fx.push(['dust', 72.5, -12, 0, MJ[1], 1.6, '240,248,255']);
  if (t > TCOL && t < TCOL + 2) { fx.push(['dust', ARX, -26, 0, TCOL + 0.35, 2.4, '235,245,255']); fx.push(['debris', ARX, -20.5, 0, TCOL, 30, 0.8, ['#e8f4ff', '#a8d4f0', '#ffffff']]); }
  for (const r of RAMS) if (t > r && t < r + 1.2) fx.push(['debris', ARX - 0.6, -23.5, 0, r + 0.05, 14, 0.7, ['#e8f4ff', '#a8d4f0', '#ffffff']]);
  if (t > TBRK && t < TBRK + 1.6) { fx.push(['debris', ARX, -24, 0, TBRK, 46, 1.3, ['#e8f4ff', '#a8d4f0', '#ffffff', '#7ab0d8']]); fx.push(['dust', ARX + 1, -26, 0, TBRK, 2.6, '235,245,255']); }
  if (t > 22.8 && t < TCOL) fx.push(['debris', ARX + 0.3, -26 + 5.8, 2.0, 22.8 + Math.floor((t - 22.8) / 0.3) * 0.3, 5, 0.3, ['#ffffff', '#cfe6f8']]);
  if (t > 33.4 && t < 35.4) { for (const s of [-1, 1]) fx.push(['dust', EDGE - 0.6, -26, s * 0.85, 33.4 + Math.floor((t - 33.4) / 0.3) * 0.3, 1.0, '240,248,255']); fx.push(['debris', EDGE + 0.2, -26.2, 0, 34.0, 24, 0.7, ['#ffffff', '#cfe6f8', '#8cc8ec']]); }
  if (t > TJ[2] && t < TJ[2] + 1.6) { const fl = floeAt(TJ[2]); fx.push(['splash', fl[0] + 1.8, SEA + 0.05, fl[2] + 0.6, TJ[2] + 0.05, 0.8]); fx.push(['dust', fl[0] - 0.3, fl[1] + 0.27, fl[2], TJ[2], 0.6, '240,248,255']); }
  render3D(cam, shk, 0.22);
  if ((t > D1 && t < 7.8) || (t > TSH[1] + 0.2 && t < TSH[2]) || (t > 17 && t < 20)) fx.push(['speed', t > 17 ? 0.55 : 0.4]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.4, 10.0], '1 ESCAPED', TJ[2], D2);
    { hero.pelvis.getWorldPosition(V3); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(Math.abs(V3.x - b.x) - 3.2, 0, 40), 24, 'MAMMOTH', mIcon); }
    cap('3 CROSSED THE GLACIER.', win(t, 0.3, 2.35), cy + 40); cap('THE ICE SHOOK.', win(t, 2.45, 4.3), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap("ONE COULDN'T STAND.", win(t, 7.5, 9.4), cy + 50); cap('ONE FELL IN.', win(t, 9.6, 10.9), cy + 50);
    cap('SHIELD. SLOPE. GO.', win(t, 11.1, 13.9), cy + 50); cap('THE BRIDGE BREAKS.', win(t, 14.1, 15.9), cy + 50, RED, 54); cap('GRAB THE SLED.', win(t, 16.1, 18.6), cy + 50);
    cap('AN OLD TUSK.', win(t, 21.7, 22.6), cy + 50); cap('PRY IT.', win(t, 22.65, 23.6), cy + 50, RED, 64); cap('BRING IT DOWN.', win(t, 23.65, 25.3), cy + 50);
    cap('THE ICE ENDS.', win(t, 26.2, 28.2), cy + 50, '#fff', 60); cap("IT WON'T STOP.", win(t, 28.3, 31.2), cy + 50); cap('JUMP.', win(t, 31.3, 32.75), cy + 50, RED, 72);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, TJ[2], 0.3) + 0.3 * pulse(t, 4.33, 0.2) + 0.3 * pulse(t, TBRK, 0.2));
};
