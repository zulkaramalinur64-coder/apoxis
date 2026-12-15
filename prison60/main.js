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
// ================= THE TUNNEL — a prisoner digs out with a spoon, 300 days, nobody notices. 60 s =================
const D1 = 8, D2 = 55, END = 60;
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.2, q.w.distanceTo(camera.position)));
const emis = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });
const V3 = new THREE.Vector3(), V4 = new THREE.Vector3();
const win = (t, a, b, f = 0.2) => prog(t, a, a + f) * (1 - prog(t, b - f, b));
let T_ = 0;

// ---------- textures (crisp, hand-painted detail) ----------
const TX = (w, h, f, rep) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const speck = (g, w, h, n, a = 0.2) => { for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const stains = (g, w, h, n, col) => { for (let i = 0; i < n; i++) { const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
const cracks = (g, w, h, n, col = 'rgba(20,20,20,.55)') => { g.strokeStyle = col; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (Math.random() - 0.5) * 40; y += Math.random() * 30; g.lineTo(x, y); } g.stroke(); } };
// cinder-block wall: pale green lower half, grey upper, painted line, grime
const blockTex = TX(1024, 1024, (g, w, h) => { const bh = 64, bw = 128; for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh; const low = y > h * 0.5; const l = (low ? 52 : 70) + Math.random() * 6;
  g.fillStyle = low ? `hsl(${150 + Math.random() * 10},${14 + Math.random() * 5}%,${l - 12}%)` : `hsl(40,${4 + Math.random() * 3}%,${l}%)`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6); }
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let r = 0; r <= h / bh; r++) g.fillRect(0, r * bh - 2, w, 4); g.fillStyle = '#7a1e22'; g.fillRect(0, h * 0.5 - 10, w, 12);
  stains(g, w, h, 40, 'rgba(60,45,20,.18)'); speck(g, w, h, 30000, 0.16); cracks(g, w, h, 14);
  g.fillStyle = 'rgba(40,30,15,.25)'; for (let i = 0; i < 18; i++) { const x = Math.random() * w; g.fillRect(x, h * 0.5 + Math.random() * 100, 2 + Math.random() * 3, 60 + Math.random() * 200); } }, [2, 1]);
const floorTex = TX(1024, 1024, (g, w, h) => { const s = 128; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(35,${5 + Math.random() * 4}%,${30 + Math.random() * 8}%)`; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  stains(g, w, h, 50, 'rgba(30,20,10,.25)'); speck(g, w, h, 40000, 0.18); cracks(g, w, h, 10); }, [3, 3]);
const asphaltTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#4a4b4e'; g.fillRect(0, 0, w, h); speck(g, w, h, 90000, 0.25); stains(g, w, h, 60, 'rgba(10,10,10,.25)'); cracks(g, w, h, 30, 'rgba(15,15,15,.7)'); }, [10, 10]);
const dirtTex = TX(1024, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a3d26'); gr.addColorStop(0.5, '#4a3020'); gr.addColorStop(1, '#3a2418'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let b = 0; b < 6; b++) { g.fillStyle = `rgba(${b % 2 ? 120 : 30},${b % 2 ? 80 : 20},${b % 2 ? 50 : 10},.18)`; g.fillRect(0, b * h / 6 + Math.random() * 40, w, 30 + Math.random() * 50); }
  speck(g, w, h, 60000, 0.22); for (let i = 0; i < 260; i++) { g.fillStyle = ['#7a6a5a', '#5f5348', '#8a7a68', '#3a3028'][i % 4]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 12, 2 + Math.random() * 8, Math.random() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,170,120,.35)'; g.lineWidth = 2; for (let i = 0; i < 25; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 50; y += 10 + Math.random() * 25; g.lineTo(x, y); } g.stroke(); } }, [4, 2]);
const grassTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#1f2e1a'; g.fillRect(0, 0, w, h); g.lineWidth = 1.5; for (let i = 0; i < 9000; i++) { g.strokeStyle = ['#2c4224', '#18260f', '#3a5230'][i % 3]; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 4, y - 4 - Math.random() * 6); g.stroke(); } }, [20, 20]);
const posterTex = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a4f8a'); gr.addColorStop(0.6, '#f0a868'); gr.addColorStop(1, '#f6d6a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(180, 120, 26, 0, 7); g.fill(); g.fillStyle = '#3a3f5a'; g.beginPath(); g.moveTo(0, 300); g.lineTo(80, 170); g.lineTo(130, 230); g.lineTo(190, 140); g.lineTo(w, 260); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#f4f4f8'; g.beginPath(); g.moveTo(190, 140); g.lineTo(170, 175); g.lineTo(212, 172); g.fill(); g.fillStyle = '#1a1a22'; g.fillRect(0, 300, w, 84); g.fillStyle = '#fff'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('FREEDOM', w / 2, 352);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); speck(g, w, h, 2500, 0.12); });
const faceTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.beginPath(); g.arc(95, 110, 14, 0, 7); g.arc(165, 110, 14, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#111'; g.beginPath(); g.arc(130, 140, 50, 0.2, Math.PI - 0.2); g.stroke(); });
const grateTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); g.fillStyle = '#15171a'; for (let i = 0; i < 7; i++) g.fillRect(16, 14 + i * 16, w - 32, 8); speck(g, w, h, 1500, 0.3); });
const tallyCv = document.createElement('canvas'); tallyCv.width = 512; tallyCv.height = 256; const tallyTex = new THREE.CanvasTexture(tallyCv); tallyTex.colorSpace = THREE.SRGBColorSpace;
let tallyN = -1; function drawTally(n) { n = Math.min(n, 300); if (n === tallyN) return; tallyN = n; const g = tallyCv.getContext('2d'); g.clearRect(0, 0, 512, 256); g.strokeStyle = 'rgba(30,25,20,.85)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < Math.min(n, 200); i++) { const grp = Math.floor(i / 5), k = i % 5, gx = 10 + (grp % 10) * 50, gy = 10 + Math.floor(grp / 10) * 60; if (gy > 220) break; g.beginPath(); if (k < 4) { g.moveTo(gx + k * 9, gy); g.lineTo(gx + k * 9 + 2, gy + 40); } else { g.moveTo(gx - 4, gy + 30); g.lineTo(gx + 34, gy + 8); } g.stroke(); } tallyTex.needsUpdate = true; }

// ---------- sets ----------
const SETS = {}; let CUR = null;
function mkSet(name, x0) { const g = new THREE.Group(); g.position.x = x0; g.visible = false; scene.add(g); SETS[name] = { g, x0 }; g.x0 = x0; return g; }
const at = (g, mesh, x, y, z) => { mesh.position.set(x, y, z); g.add(mesh); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
const plane = (g, w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; };
const cyl = (g, r, h, mat, x, y, z, seg = 14) => at(g, new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat), x, y, z);
const sph = (g, r, mat, x, y, z) => at(g, new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat), x, y, z);
const bx = (g, w, h, d, mat, x, y, z) => at(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z);
const steel = std(0x8a9098, 0.35, 0.8), dsteel = std(0x3a3e44, 0.5, 0.7), bars = std(0x2a2c30, 0.4, 0.85), wood = std(0x6a4a2e, 0.85);

// ===== CELL =====
const CELL = mkSet('cell', 0); const CW = 1.4, CB = -1.5, CF = 1.5, CH = 2.1;
{ const g = CELL; const wallM = std(0xffffff, 0.92, 0, { map: blockTex });
  plane(g, 2 * CW, 7, std(0xffffff, 0.85, 0, { map: floorTex }), 0, 0, 1.0, -Math.PI / 2);
  plane(g, 2 * CW, CH, wallM, 0, CH / 2, CB); plane(g, 3.0, CH, wallM, -CW, CH / 2, 0, 0, Math.PI / 2); plane(g, 3.0, CH, wallM, CW, CH / 2, 0, 0, -Math.PI / 2);
  plane(g, 2 * CW, 3.2, std(0x5a5a58, 0.95), 0, CH, 0, Math.PI / 2);
  // corridor + opposite wall + neighbour bars
  plane(g, 12, CH + 0.4, wallM, 0, (CH + 0.4) / 2, 4.2, 0, Math.PI); for (let i = -3; i <= 3; i++) { const l = bx(g, 0.9, 0.05, 0.12, emis(0xe8f0ff, 3), i * 1.8, CH + 0.15, 2.8); l.castShadow = false; }
  plane(g, 12, 3, std(0x4a4a48, 0.95), 0, CH + 0.4, 2.8, Math.PI / 2);
  for (const sx of [-1, 1]) { plane(g, 0.12, CH, std(0x55585c, 0.8), sx * 1.46, CH / 2, CF + 0.01); for (let i = 0; i < 8; i++) cyl(g, 0.02, CH, bars, sx * (1.6 + i * 0.18), CH / 2, CF); }
  // bars: fixed part + sliding door group
  for (let i = 0; i < 6; i++) cyl(g, 0.022, CH, bars, -1.3 + i * 0.19, CH / 2, CF);
  for (const y of [0.08, 1.15, 2.02]) bx(g, 1.2, 0.05, 0.05, bars, -0.75, y, CF);
  const door = new THREE.Group(); g.add(door); CELL.door = door; for (let i = 0; i < 7; i++) cyl(door, 0.022, CH, bars, -0.08 + i * 0.19, CH / 2, CF); for (const y of [0.08, 1.15, 2.02]) bx(door, 1.3, 0.05, 0.05, bars, 0.5, y, CF);
  bx(door, 0.14, 0.22, 0.08, dsteel, 0.02, 1.0, CF + 0.04);
  // bunk bed (left)
  const bed = new THREE.Group(); g.add(bed); for (const x of [-1.33, -0.77]) for (const z of [-1.43, -0.1]) cyl(bed, 0.025, 1.45, steel, x, 0.72, z);
  for (const y of [0.28, 0.98]) { bx(bed, 0.6, 0.04, 1.36, steel, -1.05, y, -0.77); }
  const matM = std(0x6b6e5a, 0.95), blankM = std(0x4c5a44, 0.95), pillM = std(0xe8e6de, 0.9);
  CELL.mat = bx(g, 0.56, 0.1, 1.3, matM, -1.05, 0.35, -0.77); CELL.blanket = bx(g, 0.58, 0.05, 0.9, blankM, -1.05, 0.42, -0.55); CELL.pillow = bx(g, 0.42, 0.08, 0.22, pillM, -1.05, 0.44, -1.28);
  bx(g, 0.56, 0.1, 1.3, matM, -1.05, 1.05, -0.77); bx(g, 0.58, 0.05, 0.9, std(0x6a4a3a, 0.95), -1.05, 1.12, -0.55); bx(g, 0.42, 0.08, 0.22, pillM, -1.05, 1.14, -1.28);
  for (let i = 0; i < 4; i++) bx(g, 0.04, 0.03, 0.03, steel, -0.76, 0.4 + i * 0.18, -0.05);
  // dummy (head with drawn smile under blanket)
  CELL.dummy = new THREE.Group(); g.add(CELL.dummy); const dh = sph(CELL.dummy, 0.12, std(0xffffff, 0.9, 0, { map: faceTex }), -1.05, 0.52, -1.12); dh.rotation.set(-1.2, Math.PI / 2 + 1.57, 0); bx(CELL.dummy, 0.36, 0.14, 0.7, blankM, -1.05, 0.47, -0.62);
  // toilet + sink, shelf, cup, books, vent, window, bulb
  cyl(g, 0.16, 0.36, steel, 1.12, 0.18, -1.25); bx(g, 0.34, 0.04, 0.38, steel, 1.12, 0.38, -1.25); bx(g, 0.3, 0.3, 0.08, steel, 1.12, 0.55, -1.44);
  bx(g, 0.24, 0.08, 0.3, steel, 1.27, 0.75, -0.55); cyl(g, 0.012, 0.1, dsteel, 1.22, 0.82, -0.55);
  bx(g, 0.18, 0.03, 0.7, wood, 1.31, 1.3, -0.2); [0xb03030, 0x3060a0, 0xd0a030, 0x2f8f5a].forEach((c, i) => bx(g, 0.12, 0.2 - i * 0.02, 0.035, std(c, 0.8), 1.31, 1.41 - i * 0.01, -0.45 + i * 0.045));
  cyl(g, 0.035, 0.08, std(0xd0d4da, 0.5, 0.3), 1.3, 1.36, 0.05); cyl(g, 0.008, 0.12, std(0x3aa0ff, 0.6), 1.3, 1.42, 0.05);
  const photo = plane(g, 0.16, 0.12, std(0xffffff, 0.8, 0, { map: canvasTex(128, 96, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.fillStyle = '#7fb0e0'; q.fillRect(6, 6, w - 12, h - 30); q.fillStyle = '#3a8a3a'; q.fillRect(6, 46, w - 12, 20); q.fillStyle = '#222'; q.beginPath(); q.arc(50, 40, 7, 0, 7); q.arc(80, 42, 6, 0, 7); q.fill(); }) }), 1.395, 1.55, -0.1, 0, -Math.PI / 2); photo.rotation.z = 0.08;
  CELL.vent = plane(g, 0.36, 0.18, std(0xffffff, 0.6, 0.4, { map: grateTex }), 1.395, 1.75, 0.45, 0, -Math.PI / 2);
  CELL.winM = emis(0x5a78b8, 1.2); plane(g, 0.5, 0.28, CELL.winM, 0.55, 1.75, CB + 0.01); for (let i = 0; i < 4; i++) cyl(g, 0.012, 0.3, bars, 0.37 + i * 0.12, 1.75, CB + 0.03);
  cyl(g, 0.008, 0.25, dsteel, 0, CH - 0.12, -0.2); CELL.bulbM = emis(0xffe2a0, 3); sph(g, 0.05, CELL.bulbM, 0, CH - 0.28, -0.2).castShadow = false;
  const tally = plane(g, 0.6, 0.3, new THREE.MeshStandardMaterial({ map: tallyTex, transparent: true, roughness: 1 }), -1.395, 1.45, -0.3, 0, Math.PI / 2); tally.receiveShadow = false;
  // poster on a hinge (left edge at x=0.08) + hole behind it
  CELL.holeM = new THREE.MeshBasicMaterial({ color: 0x0a0604 }); CELL.hole = plane(g, 1, 1, CELL.holeM, 0.36, 0.38, CB + 0.005); CELL.hole.geometry = new THREE.CircleGeometry(0.5, 28);
  CELL.rim = plane(g, 1, 1, std(0x5a3d26, 1), 0.36, 0.38, CB + 0.004); CELL.rim.geometry = new THREE.RingGeometry(0.5, 0.62, 28);
  const hinge = new THREE.Group(); hinge.position.set(0.08, 0, CB + 0.012); g.add(hinge); CELL.poster = hinge; const pm = plane(hinge, 0.56, 0.82, std(0xffffff, 0.75, 0, { map: posterTex, side: THREE.DoubleSide }), 0.28, 0.5, 0); pm.castShadow = true;
  for (let i = 0; i < 9; i++) { const r = at(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.02 + 0.02 * rnd(i), 0), std(0x5a3d26, 1)), 0.2 + rnd(i + 3) * 0.35, 0.02, CB + 0.05 + rnd(i + 5) * 0.12); CELL['rb' + i] = r; }
}
// ---- small details everywhere ----
const calTex = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0282e'; g.fillRect(0, 0, w, 56); g.fillStyle = '#fff'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.fillText('MARCH', w / 2, 40);
  g.strokeStyle = '#999'; g.lineWidth = 1; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(8 + i * 34, 66); g.lineTo(8 + i * 34, h - 10); g.stroke(); } for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(8, 66 + j * 48); g.lineTo(w - 10, 66 + j * 48); g.stroke(); }
  g.strokeStyle = '#c0282e'; g.lineWidth = 3; for (let d = 0; d < 26; d++) { const x = 8 + (d % 7) * 34, y = 66 + Math.floor(d / 7) * 48; g.beginPath(); g.moveTo(x + 6, y + 8); g.lineTo(x + 28, y + 40); g.moveTo(x + 28, y + 8); g.lineTo(x + 6, y + 40); g.stroke(); } });
const letterTex = canvasTex(160, 200, (g, w, h) => { g.fillStyle = '#efe8d8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a4a7a'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(14, 30 + i * 18); g.lineTo(w - 14 - (i % 3) * 18, 30 + i * 18); g.stroke(); } g.fillStyle = '#c0282e'; g.font = '900 22px Inter'; g.fillText('♥', w - 40, h - 16); });
const plateTex = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#e8e4d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = '900 60px Inter'; g.textAlign = 'center'; g.fillText('C-17', w / 2, 70); g.strokeStyle = '#222'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); });
const graffTex = canvasTex(512, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 120px Inter'; g.lineWidth = 10; g.strokeStyle = '#111'; g.textAlign = 'center'; g.save(); g.translate(w / 2, 150); g.rotate(-0.06); g.strokeText('HOPE', 0, 0); g.fillStyle = '#e8c23a'; g.fillText('HOPE', 0, 0); g.restore(); g.fillStyle = 'rgba(232,194,58,.8)'; g.fillRect(120, 190, 6, 50); g.fillRect(330, 185, 5, 60); });
const chessTex = canvasTex(256, 256, (g, w, h) => { const s = w / 8; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#2a2a2a' : '#e8e0cc'; g.fillRect(i * s, j * s, s, s); } });
const LEDM = emis(0xff2020, 4);
{ const g = CELL; const pipeM = std(0x7a6a58, 0.5, 0.6);
  // pipes along the ceiling + down the corner, with brackets and a rusty drip stain
  const p1 = cyl(g, 0.035, 2.8, pipeM, 0, CH - 0.08, CB + 0.08); p1.rotation.z = Math.PI / 2; const p2 = cyl(g, 0.025, 2.8, pipeM, 0, CH - 0.16, CB + 0.08); p2.rotation.z = Math.PI / 2;
  cyl(g, 0.03, CH, pipeM, CW - 0.06, CH / 2, CB + 0.06); for (let i = 0; i < 5; i++) bx(g, 0.03, 0.06, 0.1, dsteel, -1.2 + i * 0.6, CH - 0.12, CB + 0.05);
  // bulb cage + wire
  for (let i = 0; i < 6; i++) { const w = cyl(g, 0.004, 0.16, dsteel, Math.cos(i) * 0.07, CH - 0.28, -0.2 + Math.sin(i) * 0.07); w.castShadow = false; }
  // cell number plate, calendar, letters, photo strip, small steel mirror
  plane(g, 0.32, 0.12, std(0xffffff, 0.6, 0, { map: plateTex }), 0.2, CH + 0.12, CF + 0.05, 0, 0);
  plane(g, 0.26, 0.32, std(0xffffff, 0.8, 0, { map: calTex }), -1.395, 1.05, 0.3, 0, Math.PI / 2);
  [[-0.95, 0.05], [-0.7, -0.12]].forEach(([z, r], i) => { const l = plane(g, 0.14, 0.18, std(0xffffff, 0.85, 0, { map: letterTex }), -1.395, 1.55 + i * 0.05, z, 0, Math.PI / 2); l.rotation.x = r; });
  plane(g, 0.22, 0.28, std(0xc8ccd2, 0.15, 0.9), 1.395, 1.0, -0.75, 0, -Math.PI / 2);
  // towel on the bed rail, slippers, toilet paper, chess board, cup of pencils, book stack on floor
  bx(g, 0.03, 0.32, 0.3, std(0xd9d2c0, 0.95), -0.74, 0.86, -1.1); bx(g, 0.032, 0.03, 0.3, std(0xb03030, 0.9), -0.74, 0.8, -1.1);
  for (const dz of [0, 0.12]) bx(g, 0.1, 0.03, 0.22, std(0x2a3a5a, 0.9), -0.55, 0.015, 0.25 + dz);
  cyl(g, 0.05, 0.1, std(0xf4f2ec, 0.95), 0.92, 0.05, -1.42).rotation.x = Math.PI / 2;
  const cb = plane(g, 0.24, 0.24, std(0xffffff, 0.7, 0, { map: chessTex }), 1.31, 1.322, -0.05, -Math.PI / 2); for (let i = 0; i < 6; i++) cyl(g, 0.012, 0.03 + 0.01 * (i % 2), std(i % 2 ? 0x1a1a1a : 0xf0eadc, 0.5), 1.25 + (i % 3) * 0.05, 1.34, -0.12 + Math.floor(i / 3) * 0.12);
  [0x2f5a8a, 0x8a2f2f, 0x3a6a3a].forEach((c, i) => bx(g, 0.22 - i * 0.02, 0.04, 0.16, std(c, 0.85), 1.15, 0.02 + i * 0.04, 0.55));
  // floor drain, cobweb corner, stains, scratched initials, a cockroach
  const dr = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), std(0x2a2a2a, 0.4, 0.8)); dr.rotation.x = -Math.PI / 2; dr.position.set(0.6, 0.003, -0.2); g.add(dr);
  const web = plane(g, 0.35, 0.35, new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = 'rgba(230,230,235,.55)'; q.lineWidth = 1.5; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(i * 0.18) * w * 1.3, Math.sin(i * 0.18) * h * 1.3); q.stroke(); } for (let r = 30; r < w; r += 30) { q.beginPath(); q.arc(0, 0, r, 0, Math.PI / 2); q.stroke(); } }), transparent: true }), -CW + 0.18, CH - 0.18, CB + 0.01); web.rotation.z = Math.PI;
  CELL.roach = new THREE.Group(); g.add(CELL.roach); bx(CELL.roach, 0.05, 0.015, 0.03, std(0x3a1e10, 0.4), 0, 0.008, 0); for (let i = 0; i < 3; i++) { bx(CELL.roach, 0.004, 0.004, 0.06, std(0x2a160c, 0.5), -0.015 + i * 0.015, 0.004, 0); }
  // corridor: CCTV with blinking LED, fire extinguisher, guard's chair, sign
  const cam = new THREE.Group(); cam.position.set(1.7, CH + 0.25, 2.9); g.add(cam); bx(cam, 0.1, 0.08, 0.2, std(0xe8e8ea, 0.5), 0, 0, 0.0); cyl(cam, 0.03, 0.02, dsteel, 0, 0, -0.11).rotation.x = Math.PI / 2; const led = sph(cam, 0.012, LEDM, 0.035, 0.03, -0.1); led.castShadow = false; cam.rotation.set(0.4, 0.6, 0); CELL.led = LEDM;
  cyl(g, 0.07, 0.42, std(0xc0181e, 0.4, 0.2), -1.9, 0.21, 4.05); cyl(g, 0.02, 0.08, dsteel, -1.9, 0.46, 4.05);
  plane(g, 0.7, 0.22, std(0xffffff, 0.6, 0, { map: canvasTex(320, 100, (q, w, h) => { q.fillStyle = '#f0c020'; q.fillRect(0, 0, w, h); q.fillStyle = '#111'; q.font = '900 44px Inter'; q.textAlign = 'center'; q.fillText('NO TALKING', w / 2, 66); }) }), 0.8, 1.6, 4.18, 0, Math.PI);
}
// ===== YARD =====
const YARD = mkSet('yard', 40);
{ const g = YARD; plane(g, 40, 30, std(0xffffff, 0.95, 0, { map: asphaltTex }), 0, 0, -4, -Math.PI / 2);
  const lineM = std(0xd8d4c8, 0.9); bx(g, 8, 0.005, 0.06, lineM, 0, 0.004, -3); bx(g, 0.06, 0.005, 5, lineM, 4, 0.004, -5.5); const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.26, 40), lineM); ring.rotation.x = -Math.PI / 2; ring.position.set(4, 0.005, -5.5); g.add(ring);
  const wallM = std(0xffffff, 0.95, 0, { map: (() => { const t = blockTex.clone(); t.repeat.set(12, 2); t.needsUpdate = true; return t; })() }); bx(g, 40, 4, 0.4, wallM, 0, 2, -9); bx(g, 0.4, 4, 20, wallM, -10, 2, -2);
  for (let i = 0; i < 40; i++) { const c = at(g, new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 4, 14), steel), -20 + i, 4.2, -9); c.rotation.y = Math.PI / 2; }
  for (let i = 0; i < 20; i++) cyl(g, 0.02, 0.5, dsteel, -20 + i * 2, 4.15, -9);
  // watch tower + searchlight
  for (const [x, z] of [[-6.4, -7.4], [-5.2, -7.4], [-6.4, -6.2], [-5.2, -6.2]]) cyl(g, 0.06, 5, dsteel, x, 2.5, z);
  bx(g, 1.8, 1.1, 1.8, std(0x5a5e64, 0.7, 0.3), -5.8, 5.4, -6.8); bx(g, 1.6, 0.5, 1.6, emis(0x2a3040, 0.4), -5.8, 5.6, -6.75); bx(g, 2.2, 0.08, 2.2, dsteel, -5.8, 6.0, -6.8);
  YARD.lamp = sph(g, 0.16, emis(0xfff4d0, 4), -5.0, 5.4, -6.0);
  // hoop, benches, weights rack replaced with picnic tables, trash barrels
  cyl(g, 0.05, 2.6, dsteel, 4, 1.3, -7.2); bx(g, 1.0, 0.65, 0.04, std(0xf0f0f0, 0.6), 4, 2.6, -7.0); const rim = at(g, new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.015, 6, 20), std(0xff5a20, 0.5)), 4, 2.4, -6.8); rim.rotation.x = Math.PI / 2;
  for (const x of [-3, 0.5]) { bx(g, 1.6, 0.06, 0.6, std(0x8a8e94, 0.5, 0.5), x, 0.6, -5.5); for (const z of [-5.95, -5.05]) bx(g, 1.6, 0.05, 0.22, std(0x8a8e94, 0.5, 0.5), x, 0.36, z); cyl(g, 0.04, 0.6, dsteel, x - 0.6, 0.3, -5.5); cyl(g, 0.04, 0.6, dsteel, x + 0.6, 0.3, -5.5); }
  for (const x of [-7, 7.5]) { cyl(g, 0.25, 0.7, std(0x2f5a8a, 0.6, 0.3), x, 0.35, -8.2); }
  for (let i = 0; i < 60; i++) { const s = at(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.02 + 0.03 * rnd(i), 0), std(0x6a6a6a, 1)), -10 + rnd(i + 1) * 20, 0.01, -1 - rnd(i + 2) * 7); }
}
{ const g = YARD; const gm = new THREE.MeshBasicMaterial({ map: graffTex, transparent: true }); plane(g, 2.4, 1.2, gm, 1.5, 1.6, -8.79);
  const fence = canvasTex(256, 256, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = 'rgba(170,176,184,.9)'; q.lineWidth = 3; for (let i = -10; i < 20; i++) { q.beginPath(); q.moveTo(i * 24, 0); q.lineTo(i * 24 + 256, 256); q.stroke(); q.beginPath(); q.moveTo(i * 24 + 256, 0); q.lineTo(i * 24, 256); q.stroke(); } }); fence.wrapS = fence.wrapT = THREE.RepeatWrapping; fence.repeat.set(10, 2);
  const fm = new THREE.MeshStandardMaterial({ map: fence, transparent: true, side: THREE.DoubleSide, roughness: 0.4, metalness: 0.6 }); plane(g, 16, 2.6, fm, 2, 1.3, -6.6); for (let i = 0; i < 9; i++) cyl(g, 0.035, 2.8, dsteel, -6 + i * 2, 1.4, -6.6);
  for (let i = 0; i < 6; i++) { const pd = new THREE.Mesh(new THREE.CircleGeometry(0.3 + rnd(i) * 0.5, 20), std(0x30343a, 0.05, 0.6)); pd.rotation.x = -Math.PI / 2; pd.scale.set(1.6, 1, 1); pd.position.set(-6 + rnd(i + 2) * 12, 0.004, -0.5 - rnd(i + 4) * 5); g.add(pd); }
  for (let i = 0; i < 4; i++) { cyl(g, 0.05, 4.5, dsteel, -8 + i * 6, 2.25, -6.0); const h = bx(g, 0.5, 0.08, 0.18, dsteel, -7.8 + i * 6, 4.5, -6.0); const b = bx(g, 0.4, 0.03, 0.14, emis(0xfff0c8, 2), -7.8 + i * 6, 4.45, -6.0); b.castShadow = false; }
  for (let i = 0; i < 3; i++) { const c = at(g, new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 12), std(0xff6a10, 0.6)), 6 + i * 0.6, 0.175, -2.5); }
  for (let i = 0; i < 80; i++) { const w = at(g, new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.1 + 0.08 * rnd(i), 4), std(0x4a6a2a, 1)), -9 + rnd(i + 7) * 18, 0.05, -1 - rnd(i + 8) * 7.5); }
  const yc = new THREE.Group(); yc.position.set(-9.75, 3.6, -3); g.add(yc); bx(yc, 0.2, 0.15, 0.4, std(0xe8e8ea, 0.5), 0.2, 0, 0); sph(yc, 0.02, LEDM, 0.32, 0.05, 0.18); yc.rotation.y = 0.6;
  for (let i = 0; i < 5; i++) { const bird = new THREE.Group(); bird.position.set(-3 + i * 0.5 + rnd(i) * 0.3, 4.35, -9); g.add(bird); sph(bird, 0.05, std(0x1a1a1e, 0.8), 0, 0, 0).scale.set(1.4, 1, 1); sph(bird, 0.03, std(0x1a1a1e, 0.8), 0.06, 0.04, 0); }
}
// ===== TUNNEL (cutaway) =====
const TUN = mkSet('tunnel', 80); const TLEN = 14;
{ const g = TUN; const dM = std(0xffffff, 0.98, 0, { map: dirtTex, emissiveMap: dirtTex, emissive: 0xffffff, emissiveIntensity: 0.28 });
  plane(g, TLEN + 6, 4, dM, TLEN / 2, 0.8, -0.45); bx(g, TLEN + 6, 2.0, 1.2, dM, TLEN / 2, -1.0, 0);
  bx(g, TLEN + 6, 1.6, 0.9, dM, TLEN / 2, 1.5, -0.05);    // soil above
  bx(g, TLEN + 6, 0.1, 1.4, std(0xffffff, 1, 0, { map: grassTex }), TLEN / 2, 2.35, -0.2);   // surface
  for (let i = 0; i < 18; i++) { const x = i * 0.8 + 0.3; for (const z of [-0.36, 0.36]) bx(g, 0.05, 0.68, 0.05, wood, x, 0.34, z); bx(g, 0.07, 0.06, 0.8, wood, x, 0.68, 0); }
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, TLEN, 6), std(0xe8e4da, 0.9)); rope.rotation.z = Math.PI / 2; rope.position.set(TLEN / 2 - 1, 0.03, 0.25); g.add(rope);
  for (let i = 0; i < 40; i++) at(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.03 + 0.05 * rnd(i + 9), 0), std(0x6a5a4a, 1)), rnd(i) * TLEN, 0.03, -0.3 + rnd(i + 4) * 0.2);
  TUN.rock = at(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 1), std(0x6c6a66, 0.9, 0, { flatShading: true })), TLEN, 0.4, 0); TUN.rock.scale.set(0.8, 0.85, 0.9);
  for (let i = 0; i < 8; i++) { const p = at(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), std(0x6c6a66, 0.9, 0, { flatShading: true })), TLEN, 0.4, 0); p.visible = false; (TUN.bits = TUN.bits || []).push(p); }
  TUN.lantern = new THREE.PointLight(0xffb060, 6, 5, 1.3); g.add(TUN.lantern); TUN.lanM = emis(0xffc070, 3); TUN.lan = sph(g, 0.05, TUN.lanM, 0, 0.1, 0.2); TUN.lan.castShadow = false;
  // surface fence posts so the cutaway reads as "under the yard"
  for (let i = 0; i < 10; i++) cyl(g, 0.04, 1.2, dsteel, i * 2, 3.0, -0.6);
}
{ const g = TUN; const rootM = std(0x8a6a48, 0.9);
  for (let i = 0; i < 40; i++) { const r = cyl(g, 0.006 + 0.008 * rnd(i), 0.15 + 0.3 * rnd(i + 1), rootM, rnd(i + 2) * TLEN, 0.72 - 0.1 * rnd(i + 3), -0.2 + rnd(i + 4) * 0.5, 4); r.rotation.z = (rnd(i + 5) - 0.5) * 0.8; r.castShadow = false; }
  for (let i = 0; i < 12; i++) { const w = at(g, new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 4, 10, Math.PI * 1.3), std(0xd87a7a, 0.6)), rnd(i + 30) * TLEN, 0.01, -0.35 + rnd(i + 31) * 0.1); w.rotation.x = -Math.PI / 2; }
  for (let i = 0; i < 4; i++) { const b = cyl(g, 0.07, 0.14, std(0x6a6e74, 0.5, 0.5), 1.2 + i * 3.1, 0.07, -0.28); }
  const scr = canvasTex(512, 256, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = 'rgba(30,18,10,.6)'; q.lineWidth = 3; for (let i = 0; i < 120; i++) { const x = Math.random() * w, y = Math.random() * h; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 10, y + 5, x + 22 + Math.random() * 20, y + 2); q.stroke(); } }); scr.wrapS = THREE.RepeatWrapping; scr.repeat.set(6, 1);
  plane(g, TLEN, 0.66, new THREE.MeshBasicMaterial({ map: scr, transparent: true }), TLEN / 2, 0.36, -0.44);
}
// ===== OUTSIDE (rain, night) =====
const OUTS = mkSet("out", 120);
{ const g = OUTS; plane(g, 60, 40, std(0xffffff, 0.9, 0, { map: grassTex }), 0, 0, -6, -Math.PI / 2);
  const wm = blockTex.clone(); wm.repeat.set(14, 2); wm.needsUpdate = true; bx(g, 50, 5, 0.5, std(0xffffff, 0.95, 0, { map: wm }), 0, 2.5, -5);
  for (let i = 0; i < 50; i++) { const c = at(g, new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.013, 4, 14), steel), -25 + i, 5.25, -5); c.rotation.y = Math.PI / 2; }
  for (const x of [-7, 6]) { cyl(g, 0.08, 6.5, dsteel, x, 3.25, -5.6); bx(g, 1.4, 1, 1.4, std(0x4a4e54, 0.7), x, 6.8, -5.6); sph(g, 0.14, emis(0xfff4d0, 5), x + 0.5, 6.6, -5.0); }
  OUTS.beamM = new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  OUTS.beams = [-7, 6].map(x => { const cg = new THREE.ConeGeometry(1.6, 9, 24, 1, true); cg.translate(0, -4.5, 0); const b = new THREE.Mesh(cg, OUTS.beamM); b.position.set(x + 0.5, 6.6, -5.0); g.add(b); return b; });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x080503 })); hole.rotation.x = -Math.PI / 2; hole.position.set(0, 0.01, 0); g.add(hole);
  const mud = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.75, 24), std(0x3a2618, 1)); mud.rotation.x = -Math.PI / 2; mud.position.set(0, 0.008, 0); g.add(mud);
  for (let i = 0; i < 14; i++) at(g, new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + 0.08 * rnd(i), 0), std(0x4a3020, 1)), Math.cos(i) * (0.6 + rnd(i) * 0.4), 0.03, Math.sin(i) * (0.6 + rnd(i) * 0.4));
  for (let i = 0; i < 30; i++) { const t = at(g, new THREE.Mesh(new THREE.ConeGeometry(0.5 + rnd(i) * 0.4, 2 + rnd(i + 1) * 1.5, 7), std(0x13200f, 1, 0, { flatShading: true })), -20 + i * 1.4 + rnd(i + 2), 1.1, 6 + rnd(i + 3) * 4); }
}

{ const g = OUTS; for (let i = 0; i < 8; i++) { const pd = new THREE.Mesh(new THREE.CircleGeometry(0.4 + rnd(i) * 0.6, 20), std(0x1a2238, 0.02, 0.8)); pd.rotation.x = -Math.PI / 2; pd.scale.set(1.8, 1, 1); pd.position.set(-5 + rnd(i + 2) * 10, 0.006, -3 + rnd(i + 4) * 5); g.add(pd); }
  for (let i = 0; i < 40; i++) { const l = sph(g, 0.06, emis([0xffd890, 0xfff0d0, 0xff9050][i % 3], 3), -30 + i * 1.6 + rnd(i) * 1, 0.4 + rnd(i + 1) * 1.2, 25); l.castShadow = false; }
  for (let i = 0; i < 18; i++) { const b = sph(g, 0.25 + rnd(i) * 0.25, std(0x16241a, 1, 0, { flatShading: true }), -9 + rnd(i + 5) * 18, 0.15, 1.8 + rnd(i + 6) * 3); b.scale.set(1.4, 0.7, 1); }
  for (let i = 0; i < 12; i++) { cyl(g, 0.04, 1.4, std(0x4a3a2a, 0.9), -11 + i * 2, 0.7, 4.0); } const rail = bx(g, 24, 0.04, 0.04, std(0x4a3a2a, 0.9), 0, 1.2, 4.0); bx(g, 24, 0.04, 0.04, std(0x4a3a2a, 0.9), 0, 0.7, 4.0);
}
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x302820, 0.8); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 }); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);
const bulb = new THREE.PointLight(0xffd8a0, 4, 6, 1.4); bulb.castShadow = true; bulb.shadow.mapSize.set(1024, 1024); scene.add(bulb);
const red = new THREE.PointLight(0xff2030, 0, 8, 1.2); scene.add(red);
const flash = new THREE.PointLight(0xdfe8ff, 0, 30, 1); scene.add(flash);
function useSet(name, mood, t) { for (const k in SETS) SETS[k].g.visible = k === name; CUR = SETS[name]; const x0 = CUR.x0; red.intensity = 0; flash.intensity = 0; bulb.intensity = 0;
  if (name === 'cell') { const night = mood === 'night'; scene.background.setHex(0x0a0b0e); scene.fog.color.setHex(0x0a0b0e); scene.fog.density = 0.03;
    hemi.color.setHex(night ? 0x4a5a90 : 0xe8ecf4); hemi.groundColor.setHex(0x2a241e); hemi.intensity = night ? 0.95 : 0.75; sun.color.setHex(night ? 0x7a96ff : 0xfff0dc); sun.intensity = night ? 1.6 : 0.6; sun.position.set(x0 + 0.8, 4, -4.5); sun.target.position.set(x0 - 0.2, 0, 0.5);
    bulb.position.set(x0, CH - 0.35, -0.2); bulb.intensity = night ? 0 : 5; CELL.bulbM.emissiveIntensity = night ? 0.2 : 3; CELL.winM.emissiveIntensity = night ? 1.6 : 0.8; }
  if (name === 'yard') { scene.background.setHex(0x9aa6b4); scene.fog.color.setHex(0x9aa6b4); scene.fog.density = 0.03; hemi.color.setHex(0xdfe6f0); hemi.groundColor.setHex(0x4a4640); hemi.intensity = 0.9; sun.color.setHex(0xfff0dc); sun.intensity = 1.6; sun.position.set(x0 + 6, 10, 5); sun.target.position.set(x0, 0, -3); }
  if (name === 'tunnel') { scene.background.setHex(0x0a0806); scene.fog.color.setHex(0x0a0806); scene.fog.density = 0.06; hemi.color.setHex(0x9a8a7a); hemi.groundColor.setHex(0x2a1a10); hemi.intensity = 1.3; sun.intensity = 0.8; scene.fog.density = 0.015; sun.color.setHex(0x9fb0ff); sun.position.set(x0 + 3, 8, 6); sun.target.position.set(x0 + 3, 0, 0); }
  if (name === 'out') { scene.background.setHex(0x0b1020); scene.fog.color.setHex(0x0b1020); scene.fog.density = 0.035; hemi.color.setHex(0x5a6a9a); hemi.groundColor.setHex(0x101010); hemi.intensity = 0.35; sun.color.setHex(0x9fb0ff); sun.intensity = 0.8; sun.position.set(x0 - 4, 8, 6); sun.target.position.set(x0, 0, 0); }
}

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.6)'; hero.glowK = 0.35; hero.acc = 'hero';
const guard = makeChar(false); guard.bodyCol = '#4a5a7e'; guard.shadeCol = '#3a4866'; guard.glowCol = 'rgba(0,0,0,0)'; guard.acc = 'guard'; setBulk(guard, 0.2);
const mate = makeChar(false); mate.glowCol = 'rgba(255,255,255,0.22)'; mate.acc = 'mate'; setBulk(mate, 0.1);
const inm = [0, 1, 2].map(i => { const c = makeChar(false); c.glowCol = 'rgba(255,255,255,0.15)'; c.acc = 'inm' + i; setBulk(c, 0.08 + 0.05 * i); return c; });
const ALL = [hero, guard, mate, ...inm];
function reset() { for (const c of ALL) { c.clipHole = false; c.root.visible = false; c.grey = 0; c.tag = null; c.alpha = 1; c.prop = null; c.dirt = 0; c.flash = 0; } }
const show = c => (c.root.visible = true, c); const W0 = () => CUR.x0;
function stand(c, x, z, pose, fwd = [0, 0, 1], y = 0) { show(c); applyPose(c, pose); standAt(c, [W0() + x, y, z], fwd); }
function seat(c, x, y, z, pose, fwd) { show(c); applyPose(c, pose); orient(c, fwd); pelvisAt(c, [W0() + x, y, z]); }
let bubbles = [], fx = [];
function say(c, s, col, t, a, b) { if (t > a && t < b) bubbles.push([c, s, col, win(t, a, b, 0.15)]); }

// ---------- poses ----------
const KNEEL = { lean: 0.22, head: -0.1, L: [0.05, -1.57, 0.16], R: [0.05, -1.57, 0.16], aL: [1.0, 0.2, 0.5, 0], aR: [1.0, 0.2, 0.5, 0] };   // upright kneel: thighs down, shins flat on the floor
const DIG = t => ({ ...KNEEL, lean: 0.35 + 0.04 * Math.sin(t * 16), aR: [1.25 + 0.3 * Math.sin(t * 16), 0.05, 0.5 + 0.35 * Math.sin(t * 16 + 1), 0], aL: [1.5, 0.3, 0.3, 0] });
// on all fours: torso tilted ~72 deg, thighs vertical, shins flat, arms vertical; diagonal gait (left hand + right knee move together)
const CRAWL = ph => { const s1 = Math.sin(ph), l1 = Math.max(0, Math.cos(ph)), l2 = Math.max(0, -Math.cos(ph));
  return { lean: 1.25 + 0.03 * Math.sin(2 * ph), head: -0.95, roll: 0.05 * s1, py: 0.01 * Math.sin(2 * ph),
    L: [0.22 * s1, -1.57 + 0.35 * l2, 0.16], R: [-0.22 * s1, -1.57 + 0.35 * l1, 0.16],
    aL: [1.25 - 0.28 * s1, 0.12, 0.35 * l1, 0], aR: [1.25 + 0.28 * s1, 0.12, 0.35 * l2, 0] }; };
const CRAWL_Y = 0.255;   // pelvis height on all fours (thigh 0.22 + knee pad)
const BEHIND = { ...STAND, lean: 0.02, aL: [-0.35, 0.12, 1.1, 0], aR: [-0.35, 0.12, 1.1, 0] };
const NOD = t => ({ ...BEHIND, head: 0.15 + 0.15 * Math.max(0, Math.sin(t * 6)) });
const SITB = { ...SIT, lean: 0.25, head: 0.15, aL: [0.5, 0.1, 1.0, 0], aR: [0.5, 0.1, 1.0, 0] };
const LOOKW = { ...SIT, lean: 0.05, head: -0.05, aL: [0.4, 0.15, 0.9, 0], aR: [0.4, 0.15, 0.9, 0] };
const POUR = { lean: 0.55, head: 0.3, L: [0.2, -0.2, 0.1], R: [0.1, -0.1, 0.1], aL: [1.2, 0.1, 0.3, 0], aR: [1.2, 0.1, 0.3, 0] };
const SLEEVE = u => ({ ...STAND, head: 0.25, aL: [lerp(0.5, 0.9, u), 0.15, lerp(1.2, 1.9, u), 0], aR: [lerp(1.3, 0.9, u), 0.1, lerp(0.4, 1.7, u), 0] });
const PULL = u => ({ lean: lerp(0.4, -0.15, u), head: 0.15, L: [0.3, -0.3, 0.12], R: [-0.2, 0, 0.12], aL: [lerp(1.3, 0.6, u), 0.1, lerp(0.2, 0.9, u), 0], aR: [lerp(1.3, 0.6, u), 0.1, lerp(0.2, 0.9, u), 0] });
const FLASHP = { ...STAND, lean: 0.05, head: 0.1, aR: [1.35, 0.05, 0.15, 0], aL: [0.05, 0.12, 0.2, 0] };
const YAWN = { ...STAND, lean: -0.15, head: -0.45, aL: [0.6, 0.3, 2.4, 0], aR: [1.2, 0.05, 0.2, 0] };
const REACH = { ...STAND, lean: 0.25, head: 0.1, aR: [1.4, 0.15, 0.2, 0], aL: [0.05, 0.12, 0.2, 0] };
const SHOCKP = { lean: -0.15, head: -0.1, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [0.4, 0.3, 2.3, 0], aR: [0.4, 0.3, 2.3, 0] };
const GIVE = { ...STAND, lean: 0.12, head: 0.2, aR: [1.3, 0.1, 0.3, 0], aL: [0.05, 0.12, 0.2, 0] };
const TAKE = { ...STAND, lean: 0.08, head: 0.25, aR: [1.2, 0.05, 0.5, 0], aL: [0.05, 0.12, 0.2, 0] };
const SIT_DARK = { ...SIT, lean: 0.45, head: 0.55, L: [1.9, -2.2, 0.12], R: [1.9, -2.2, 0.12], aL: [0.9, 0.15, 0.6, 0], aR: [0.9, 0.15, 0.6, 0] };
const STRIKE = u => ({ ...KNEEL, lean: lerp(0.0, 0.45, u), head: -0.15, aR: [lerp(2.5, 1.2, u), 0.15, lerp(0.9, 0.1, u), 0], aL: [1.3, 0.3, 0.3, 0] });
const OPEN = t => ({ lean: -0.12, head: -0.45, L: [0, 0, 0.14], R: [0, 0, 0.14], aL: [0.25, 1.95 + 0.05 * Math.sin(t * 2), 0.1, 0], aR: [0.25, 1.95 + 0.05 * Math.sin(t * 2 + 1), 0.1, 0] });
const CLIMB_OLD = u => ({ lean: lerp(0.9, 0.05, u), head: lerp(-0.6, -0.1, u), L: [lerp(1.6, 0, u), lerp(-1.6, 0, u), 0.14], R: [lerp(0.4, 0, u), lerp(-1.4, 0, u), 0.14], aL: [lerp(1.3, 0.1, u), 0.2, 0.3, 0], aR: [lerp(1.3, 0.1, u), 0.2, 0.3, 0] });
const EDGE = u => ({ lean: lerp(0.55, 0.15, u), head: lerp(-0.5, -0.15, u), L: [lerp(0.3, 1.4, prog(u, 0.4, 0.8)) * (u < 0.8 ? 1 : 1 - prog(u, 0.8, 1)), lerp(-0.3, -1.6, prog(u, 0.4, 0.8)) * (u < 0.8 ? 1 : 1 - prog(u, 0.8, 1)), 0.14], R: [0.1, -0.2, 0.14], aL: [lerp(1.2, 0.3, prog(u, 0.5, 1)), 0.35, lerp(0.6, 0.2, u), 0], aR: [lerp(1.2, 0.3, prog(u, 0.5, 1)), 0.35, lerp(0.6, 0.2, u), 0] });
const walk = (t, sp = 1.3) => gaitPose(t * sp * Math.PI / 0.6, false);

// ---------- story data ----------
const DAYS = [[0, 1], [D1, 1], [9.5, 14], [11, 38], [12.5, 71], [14, 112], [15.5, 150], [17, 188], [18.5, 221], [20, 233], [35, 258], [43, 299], [55, 300]];
const dayAt = t => { for (let i = DAYS.length - 1; i >= 0; i--) if (t >= DAYS[i][0]) { const n = DAYS[i + 1]; return n ? Math.round(lerp(DAYS[i][1], n[1], ease(prog(t, DAYS[i][0], n[0])))) : DAYS[i][1]; } return 1; };
const SUS = [[0, 0], [D1, 0.05], [12.5, 0.08], [13.2, 0.22], [14, 0.1], [20, 0.12], [21.6, 0.45], [22.8, 0.6], [24, 0.32], [25.2, 0.55], [26.4, 0.78], [27.6, 0.45], [28.6, 0.5], [29.4, 0.68], [30.4, 0.3], [31.6, 0.4], [33.5, 0.96], [34.0, 0.42], [37.2, 0.4], [38.5, 0.66], [40.3, 0.38], [43, 0.45], [54.7, 1.0]];
const susAt = t => { for (let i = SUS.length - 1; i >= 0; i--) if (t >= SUS[i][0]) { const n = SUS[i + 1]; return n ? lerp(SUS[i][1], n[1], ease(prog(t, SUS[i][0], n[0]))) : SUS[i][1]; } return 0; };
const holeR = t => t < 5.6 ? 0 : lerp(0.05, 0.27, clamp(dayAt(t) / 150));
const BEAT = 1.5; const mb = t => Math.floor((t - D1) / BEAT);

function cellBase(t, mood, opts = {}) { CELL.led.emissiveIntensity = Math.sin(t * 6) > 0.3 ? 5 : 0.2; const rp = (t * 0.15) % 1; CELL.roach.position.set(-0.2 + 1.2 * rp, 0, 1.2 - 0.6 * Math.sin(rp * 6)); CELL.roach.rotation.y = 0.5 * Math.cos(rp * 6);
  useSet('cell', mood, t); drawTally(dayAt(t)); const d = CELL.door; d.position.x = opts.door != null ? opts.door : 0;
  const r = holeR(t); CELL.hole.visible = CELL.rim.visible = r > 0; CELL.hole.scale.setScalar(Math.max(0.01, r * 2)); CELL.rim.scale.setScalar(Math.max(0.01, r * 2));
  CELL.poster.rotation.y = opts.poster || 0; CELL.poster.visible = !opts.noPoster; CELL.dummy.visible = !!opts.dummy; CELL.blanket.visible = !opts.dummy && !opts.noBlanket;
  CELL.mat.rotation.set(0, 0, opts.mat || 0); CELL.mat.position.set(-1.05 + (opts.mat ? 0.12 : 0), 0.35 + (opts.mat ? 0.12 : 0), -0.77);
  for (let i = 0; i < 9; i++) CELL['rb' + i].visible = !!opts.rubble;
}
const camC = (cp, look, fov = 55, zf) => ({ cp: [cp[0] + CUR.x0, cp[1], cp[2]], look: [look[0] + CUR.x0, look[1], look[2]], fov, zf: zf || (CUR === TUN ? 1.0 : CUR === OUTS ? 1.25 : 2.1) });

function story(t) {
  reset(); bubbles = []; fx = []; let cam;
  // ===== 0-3 slam + sit =====
  if (t < 3.0) { cellBase(t, 'day', { door: lerp(0.95, 0, easeOut(prog(t, 0, 0.35))) });
    if (t < 1.4) { stand(hero, 0.1, 0.4, breathe(BEHIND, t), [0, 0, 1]); stand(guard, 0.9 + 1.5 * prog(t, 0.4, 1.4), 2.1, mixPose(REACH, walk(t), prog(t, 0.35, 0.6)), [1, 0, 0]); }
    else { const u = ease(prog(t, 1.4, 2.1)); seat(hero, lerp(0.1, -1.0, u), lerp(0.47, 0.6, u), lerp(0.4, -0.5, u), mixPose(walk(t), LOOKW, u), [lerp(0, 1, u), 0, lerp(1, 0.2, u)]); }
    const u = ease(prog(t, 1.2, 3.0)); cam = camC([lerp(0.4, 0.6, u), lerp(1.2, 1.0, u), lerp(3.6, 1.2, u)], [lerp(0, 0.3, u), lerp(1.0, 0.55, u), lerp(0, -1.4, u)], lerp(55, 45, u));
    fx.push(['bars', 1 - prog(t, 1.0, 1.3)]); }
  // ===== 3-5 dinner tray, spoon into sleeve =====
  else if (t < 5.0) { cellBase(t, 'day'); const u = prog(t, 3.0, 5.0);
    stand(guard, 0.9, 2.0, REACH, [0, 0, -1]); stand(hero, 0.6, 1.15, SLEEVE(ease(prog(t, 3.8, 4.5))), [0, 0, 1]); hero.prop = t < 4.4 ? 'tray' : 'traynospoon'; if (t > 4.0 && t < 4.6) hero.prop = 'spoonslide';
    say(guard, 'DINNER.', '#ffffff', t, 3.1, 4.0);
    cam = camC([lerp(-0.2, -0.1, u), 1.15, lerp(0.0, 0.2, u)], [0.6, 0.75, 1.3], 42); }
  // ===== 5-8 night: poster corner, start digging =====
  else if (t < D1) { const pp = t < 6.0 ? ease(prog(t, 5.1, 5.9)) * -1.6 : -1.6; cellBase(t, 'night', { poster: pp, dummy: true });
    if (t < 6.0) stand(hero, 0.62, -1.05, mixPose(STAND, REACH, prog(t, 5.0, 5.4)), [0, 0, -1]); else { seat(hero, 0.12, 0.265, -1.12, DIG(t), [0.35, 0, -1]); hero.prop = 'spoon'; if (t > 6.2) fx.push(['debris', 0.36, 0.38, CB + 0.05, t]); }
    const u = ease(prog(t, 5.0, 8)); cam = camC([lerp(1.1, 0.9, u), lerp(1.2, 1.1, u), lerp(0.3, -0.2, u)], [0.3, 0.4, -1.4], 50, 2.3); }
  // ===== 8-20 montage =====
  else if (t < 20) { const b = mb(t), lt = t - D1 - b * BEAT;
    if (b === 0) { cellBase(t, 'night', { poster: -1.6, dummy: true, rubble: true }); seat(hero, 0.12, 0.265, -1.12, DIG(t), [0.35, 0, -1]); hero.prop = 'spoon'; fx.push(['debris', 0.36, 0.38, CB + 0.05, t]); cam = camC([0.9, 1.1, -0.2], [0.3, 0.38, -1.4], 50, 1.7); }
    if (b === 1) { cellBase(t, 'night', { poster: -1.6, dummy: true, rubble: true }); seat(hero, 0.5, 0.265, -0.8, { ...KNEEL, aL: [1.1, 0.25, 0.4, 0], aR: [1.1, 0.25, 0.4, 0] }, [0, 0, -1]); hero.prop = 'sock'; cam = camC([1.2, 0.8, 0.2], [0.4, 0.3, -0.9], 45); }
    if (b === 2) { useSet('yard'); const x = -2 + lt * 1.1; stand(hero, x, 0, walk(t), [1, 0, 0]); hero.dirt = 1; fx.push(['trickle', hero, t]);
      stand(inm[0], -4, -2.0, breathe(STAND, t), [1, 0, 0.3]); stand(inm[1], -3.4, -2.2, breathe(BEHIND, t + 1), [-1, 0, 0.3]); stand(guard, 3, -4, FLASHP, [-1, 0, 0.6]); guard.prop = 'baton';
      cam = camC([x + 0.6, 0.8, 3.0], [x, 0.45, 0], 42); }
    if (b === 3) { cellBase(t, 'day', { poster: 0 }); stand(hero, 0.55, 1.15, NOD(t), [-0.3, 0, 1]); stand(guard, -1.0 + lt * 0.35, 2.15, mixPose(walk(t), FLASHP, 0.3), [1, 0, 0]); guard.prop = 'clip'; say(guard, '#4721?', '#ffffff', t, D1 + 3 * BEAT + 0.05, D1 + 3 * BEAT + 0.7); say(hero, 'HERE, SIR.', '#ffb0b8', t, D1 + 3 * BEAT + 0.75, D1 + 4 * BEAT);
      cam = camC([1.0, 1.0, 3.6], [0.3, 0.7, 1.2], 48); fx.push(['bars', 1]); }
    if (b === 4) { cellBase(t, 'night', { poster: -1.6, dummy: true }); const u = prog(lt, 0, BEAT); seat(hero, 0.36, CRAWL_Y, lerp(-0.6, -1.25, u), CRAWL(t * 7), [0, 0, -1]); hero.alpha = 1 - prog(u, 0.5, 0.95);
      cam = camC([0.9, 1.0, 0.6], [-0.3, 0.45, -1.0], 55); fx.push(['tag', 'DUMMY IN THE BED', -1.05, 0.7, -1.1]); }
    if (b === 5) { useSet('tunnel'); const x = 1 + lt * 0.55; seat(hero, x, CRAWL_Y, 0, CRAWL(t * 6.5), [1, 0, 0]); hero.prop = 'spoon'; TUN.lan.position.set(x + 0.45, 0.06, 0.2); TUN.lantern.position.set(TUN.x0 + x + 0.45, 0.3, 0.3); cam = camC([x + 0.3, 0.9, 2.6], [x + 0.3, 0.6, 0], 45); }
    if (b === 6) { cellBase(t, 'day'); seat(hero, 1.12, 0.5, -0.95, POUR, [0, 0, -1]); hero.prop = 'sock'; fx.push(['spoons', lt]); cam = camC([0.3, 1.2, 0.4], [1.0, 0.4, -1.1], 48); }
    if (b === 7) { useSet('yard'); const x = 0.5 + lt * 0.8; stand(hero, x, 0, mixPose(walk(t), STAND, 0.2), [1, 0, 0]); hero.dirt = 1; fx.push(['trickle', hero, t]); fx.push(['stomp', hero, t]);
      stand(inm[2], x + 1.6, -0.8, breathe(STAND, t), [-1, 0, 0.3]); stand(inm[0], x + 2.3, -1.0, breathe(BEHIND, t), [-1, 0, 0.5]); cam = camC([x - 0.6, 1.7, 3.4], [x + 0.6, 0.3, -0.3], 40); fx.push(['search', t]); }
  }
  // ===== 20-24 CELL SEARCH =====
  else if (t < 24) { const u = prog(t, 20, 24); cellBase(t, 'day', { poster: 0, noBlanket: t > 21.0, mat: t > 21.9 ? -0.9 * ease(prog(t, 21.9, 22.4)) * (1 - ease(prog(t, 23.2, 23.7))) : 0 });
    stand(hero, 0.95, 0.9, breathe(BEHIND, t), [-0.5, 0, 1]); stand(guard, -0.45, -0.6, t < 21.9 ? PULL(prog(t, 20.6, 21.0)) : PULL(1 - prog(t, 21.9, 22.3)), [-1, 0, -0.2]);
    if (t > 20.9 && t < 21.6) fx.push(['blanket', prog(t, 20.9, 21.6)]); say(guard, 'CELL SEARCH!', '#ffffff', t, 20.1, 21.4);
    if (t > 22.5 && t < 23.4) { cam = camC([0.4, 1.45, 0.3], [1.39, 1.72, 0.45], 36, 1.5); fx.push(['ventSpoons']); } else cam = camC([1.0, 1.35, 1.35], [-0.6, 0.55, -0.6], 55);
    say(guard, 'CLEAN.', '#ffffff', t, 23.4, 24); }
  // ===== 24-28 NIGHT CHECK =====
  else if (t < 28) { cellBase(t, 'night', { poster: 0, dummy: true }); const gx = lerp(-1.4, 1.6, prog(t, 24.1, 27.7));
    stand(guard, gx, 2.1, t > 25.6 && t < 26.8 ? (t > 26.2 ? YAWN : FLASHP) : mixPose(walk(t, 0.8), FLASHP, 0.6), t > 25.2 && t < 26.6 ? [-0.3, 0, -1] : [1, 0, 0]); guard.prop = 'torch';
    fx.push(['beam', guard, t > 25.2 && t < 26.6 ? [-1.05, 0.5, -0.9] : [gx + 0.6, 0.1, 1.2]]); say(guard, '*yawn*', '#ffffff', t, 26.2, 27.2);
    cam = camC([1.25, 1.55, -1.35], [-0.2, 0.7, 1.0], 58, 1.0); fx.push(['dark']); }
  // ===== 28-31.5 CELLMATE =====
  else if (t < 31.5) { cellBase(t, 'day', { poster: 0 });
    if (t < 29.4) { seat(mate, -1.05, 1.2, -0.5, breathe(LOOKW, t), [1, 0, 0.2]); stand(hero, 0.3, 0.0, breathe(STAND, t), [-1, 0, 0.3]); hero.dirt = 1;
      cam = t < 28.7 ? camC([0.5, 0.9, 1.2], [-0.2, 0.6, -0.2], 50) : camC([0.5, 1.2, 1.2], [-0.6, 1.2, -0.4], 45); say(mate, '...', '#ffffff', t, 28.8, 29.4); if (t < 28.7) fx.push(['zoomshoe']); }
    else { const u = prog(t, 29.4, 31.5); stand(mate, -0.35, -0.05, t > 30.0 ? GIVE : breathe(STAND, t), [1, 0, 0.1]); stand(hero, 0.35, 0.0, t > 30.2 ? TAKE : breathe(STAND, t), [-1, 0, 0.1]); mate.prop = t < 30.6 ? 'spoon' : null; hero.prop = t >= 30.6 ? 'spoon' : null; hero.dirt = 1;
      say(mate, 'TAKE MINE.', '#ffffff', t, 29.7, 31.4); cam = camC([0.0, 1.05, 1.5], [0.0, 0.7, -0.1], 42); } }
  // ===== 31.5-35 GUARD AT THE POSTER =====
  else if (t < 35) { const pull = t < 33.6 ? ease(prog(t, 32.4, 33.5)) * -0.22 : -0.22 * (1 - ease(prog(t, 33.6, 33.8))); cellBase(t, 'day', { poster: pull, door: 0.95 });
    stand(guard, 0.85, -0.95, t < 33.6 ? mixPose(breathe(STAND, t), REACH, prog(t, 32.0, 32.5)) : walk(t), t < 33.7 ? [-0.6, 0, -1] : [0.2, 0, 1]); guard.prop = 'baton';
    stand(hero, -0.5, 0.6, breathe(BEHIND, t), [0.6, 0, -0.8]); hero.flash = t > 32.4 && t < 33.6 ? 1 : 0;
    say(guard, 'NICE POSTER...', '#ffffff', t, 31.7, 32.9); if (t > 33.6) { red.intensity = 6 * (0.5 + 0.5 * Math.sin(t * 20)); red.position.set(CUR.x0, 1.9, 1.0); say(guard, 'LUNCH!', '#ffffff', t, 33.8, 35); }
    cam = t < 33.6 && t > 32.4 ? camC([0.4, 1.0, 0.0], [0.45, 0.6, -1.5], 38) : camC([0.6, 1.3, 1.4], [0.1, 0.7, -1.0], 52); fx.push(['bell', t]); }
  // ===== 35-43 TUNNEL, footsteps above =====
  else if (t < 43) { useSet('tunnel'); const x = 4 + (t > 40.4 ? (t - 37.1) : Math.min(t, 38.3) - 35) * 0.5; seat(hero, x, CRAWL_Y - (t > 38.3 && t < 40.4 ? 0.04 : 0), 0, t > 38.3 && t < 40.4 ? { ...CRAWL(1.2), lean: 1.4, head: -0.6 } : CRAWL(t * 6.5), [1, 0, 0]); hero.prop = 'spoon';
    TUN.lan.position.set(x + 0.45, 0.06, 0.2); TUN.lantern.position.set(TUN.x0 + x + 0.45, 0.3, 0.3); TUN.lantern.intensity = 6;
    if (t > 37.2 && t < 41) { stand(guard, x - 1.6 + (t - 37.2) * 0.9, -0.1, walk(t, 0.9), [1, 0, 0], 2.4); guard.prop = 'baton'; }
    if (t > 38.4 && t < 40.4) fx.push(['sand', x, t]);
    const u = ease(prog(t, 35, 43)); cam = camC([x + 0.2, lerp(1.5, 1.4, u), lerp(4.4, 4.0, u)], [x + 0.2, 1.35, 0], 40); }
  // ===== 43-51 ROCK, spoon breaks, doubt =====
  else if (t < 51) { useSet('tunnel'); const x = TLEN - 0.75; TUN.rock.visible = true;
    if (t < 45.2) { seat(hero, x, 0.265, 0, t < 44.6 ? DIG(t) : STRIKE(0.5), [1, 0, 0]); hero.prop = t < 44.6 ? 'spoon' : 'broken'; if (t < 44.6) fx.push(['sparks', x + 0.4, t]); }
    else { seat(hero, x - 0.1, 0.17, 0, breathe(SIT_DARK, t), [0.6, 0, 0.8]); hero.prop = 'brokenGround'; }
    TUN.lan.position.set(x + 0.2, 0.06, 0.3); TUN.lantern.position.set(TUN.x0 + x + 0.2, 0.3, 0.4); TUN.lantern.intensity = lerp(6, 2.5, prog(t, 45, 50));
    const u = ease(prog(t, 45.2, 51)); cam = t < 45.2 ? camC([x + 0.1, 0.7, 2.5], [x + 0.35, 0.45, 0], 40) : camC([x + 0.1, lerp(0.85, 0.7, u), lerp(2.8, 2.2, u)], [x + 0.05, 0.4, 0], 40);
    if (t > 44.55 && t < 45.0) fx.push(['snap', x + 0.35, t]); }
  // ===== 51-55 BUILD: strike on every beat =====
  else if (t < D2) { useSet('tunnel'); const x = TLEN - 0.75; TUN.rock.visible = true; const ph = ((t - 51) % 0.5) / 0.5; seat(hero, x, 0.265, 0, STRIKE(ph < 0.25 ? ease(ph / 0.25) : 1 - ease((ph - 0.25) / 0.75)), [1, 0, 0]); hero.prop = 'broken';
    TUN.lan.position.set(x + 0.2, 0.06, 0.3); TUN.lantern.position.set(TUN.x0 + x + 0.2, 0.3, 0.4); TUN.lantern.intensity = 5; red.intensity = 2 + 6 * prog(t, 51, 54.78); red.position.set(TUN.x0 + x, 0.6, 1);
    fx.push(['crack', TLEN, Math.floor((t - 51) / 0.5) + 1]); if (ph < 0.2) fx.push(['sparks', x + 0.4, t]); const u = ease(prog(t, 51, 54.78)); cam = camC([x + 0.15, 0.65, lerp(2.6, 1.9, u)], [x + 0.35, 0.42, 0], lerp(40, 36, u)); }
  // ===== 55-56.6 OUTSIDE: climbs out of the hole =====
  else if (t < 56.6) { useSet('out'); const u = ease(prog(t, 55.05, 56.4)); const y = u < 0.55 ? lerp(-0.42, 0.2, u / 0.55) : lerp(0.2, 0.47, (u - 0.55) / 0.45);
    seat(hero, lerp(0.0, 0.5, prog(u, 0.5, 1)), y, lerp(0.05, 0.25, prog(u, 0.5, 1)), u < 0.97 ? EDGE(u) : STAND, [1, 0, 0.2]); hero.clipHole = u < 0.8;
    flash.intensity = 60 * pulse(t, 55.0, 0.12); flash.position.set(OUTS.x0 + 2, 8, 6);
    cam = camC([1.3, 0.75, 2.6], [0.25, 0.35, 0], 45); fx.push(['rain', t]); fx.push(['beams', t]); fx.push(['puddles', t]); }
  // ===== 56.6-58 CELL: guard finds the dummy and the hole =====
  else if (t < 58.0) { const rip = t > 57.3; cellBase(t, 'day', { noPoster: rip, dummy: true, noBlanket: true, door: 0.95 }); CELL.dummy.children[1].visible = t < 56.9;
    stand(guard, t < 57.3 ? -0.45 : 0.4, t < 57.3 ? -0.5 : -0.9, t < 57.3 ? PULL(prog(t, 56.6, 56.9)) : SHOCKP, t < 57.3 ? [-1, 0, -0.2] : [0, 0, -1]); guard.prop = 'clip';
    say(guard, t < 57.3 ? '#4721??' : '!!!', '#ffffff', t, 56.7, 58); fx.push(['brokenFloor']); red.intensity = 5 * (0.5 + 0.5 * Math.sin(t * 18)); red.position.set(CUR.x0, 1.9, 1.0);
    cam = t < 57.3 ? camC([0.3, 1.2, 0.8], [-0.9, 0.5, -1.0], 48) : camC([0.5, 1.0, 0.4], [0.35, 0.45, -1.5], 50); }
  // ===== 58-60 OUTSIDE: arms open in the rain =====
  else { useSet('out'); stand(hero, 0.9, 0.6, OPEN(t), [0.2, 0, 1]); flash.intensity = 80 * pulse(t, 58.4, 0.1) + 40 * pulse(t, 58.62, 0.08); flash.position.set(OUTS.x0 + 2, 8, 6);
    const u = ease(prog(t, 58, 60)); cam = camC([lerp(0.9, 0.9, u), lerp(0.5, 0.65, u), lerp(3.4, 2.5, u)], [0.9, lerp(0.85, 0.9, u), 0], 50); fx.push(['rain', t]); fx.push(['beams', t]); }
  if (CUR === OUTS) OUTS.beams.forEach((b, i) => { b.rotation.set(0.55, 0, 0.5 * Math.sin(t * 0.8 + i * 2.2)); });
  return cam;
}

// ---------- per-character extras ----------
function spoon2D(x, y, ang, s, broken = false) { octx.save(); octx.translate(x, y); octx.rotate(ang); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.fillStyle = '#d8dde4'; octx.lineWidth = Math.max(2, s * 0.06);
  octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(broken ? s * 0.45 : s * 0.7, 0); octx.lineWidth = s * 0.14; octx.stroke(); octx.strokeStyle = '#d8dde4'; octx.lineWidth = s * 0.08; octx.stroke();
  if (!broken) { octx.lineWidth = Math.max(2, s * 0.06); octx.strokeStyle = DARK; octx.beginPath(); octx.ellipse(s * 0.86, 0, s * 0.18, s * 0.11, 0, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = 'rgba(255,255,255,.7)'; octx.beginPath(); octx.ellipse(s * 0.82, -s * 0.03, s * 0.06, s * 0.03, 0, 0, 7); octx.fill(); }
  else { octx.strokeStyle = DARK; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(s * 0.45, -s * 0.07); octx.lineTo(s * 0.5, -s * 0.02); octx.lineTo(s * 0.44, s * 0.02); octx.lineTo(s * 0.5, s * 0.07); octx.stroke(); } octx.restore(); }
window.EXTRA = (c, P, r, k, ol) => { octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol; const H0 = P.head;
  if (c.acc === 'hero') { const mx = lerp(P.neck.x, P.pel.x, 0.3), my = lerp(P.neck.y, P.pel.y, 0.3); octx.fillStyle = '#ff7a1a'; octx.beginPath(); octx.roundRect(mx - r * 0.42, my - r * 0.18, r * 0.84, r * 0.36, r * 0.06); octx.fill(); octx.lineWidth = Math.max(1.5, ol * 0.5); octx.stroke();
    octx.fillStyle = '#111'; octx.font = `900 ${Math.max(7, r * 0.28)}px Inter`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText('4721', mx, my + 1); }
  if (c.acc === 'guard') { octx.fillStyle = '#1f2a44'; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, Math.PI * 1.05, Math.PI * 1.95); octx.closePath(); octx.fill(); octx.lineWidth = ol; octx.stroke();
    octx.beginPath(); octx.ellipse(H0.x + r * 0.35, H0.y - r * 0.15, r * 0.75, r * 0.14, 0, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = '#f2c230'; octx.beginPath(); octx.arc(H0.x, H0.y - r * 0.55, r * 0.14, 0, 7); octx.fill(); }
  if (c.acc === 'mate') { octx.fillStyle = '#2f5a8a'; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.4, Math.PI * 1.0, Math.PI * 2.0); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = '#3a2a1e'; octx.beginPath(); octx.arc(H0.x, H0.y + r * 0.45, r * 0.6, 0.15, Math.PI - 0.15); octx.fill(); }
  if (c.acc && c.acc.startsWith('inm')) { const col = ['#2a2a2e', '#7a4a2a', '#b8b8b8'][+c.acc[3]]; octx.fillStyle = col; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.2, Math.PI * 1.1, Math.PI * 1.9); octx.closePath(); octx.fill(); }
  const hR = P.hR, hL = P.hL;
  if (c.prop === 'spoon') spoon2D(hR.x, hR.y, -0.4, r * 1.7);
  if (c.prop === 'broken') spoon2D(hR.x, hR.y, -0.4, r * 1.7, true);
  if (c.prop === 'tray' || c.prop === 'traynospoon' || c.prop === 'spoonslide') { const mx = (hL.x + hR.x) / 2, my = (hL.y + hR.y) / 2; octx.fillStyle = '#9aa0a8'; octx.beginPath(); octx.roundRect(mx - r * 1.3, my - r * 0.2, r * 2.6, r * 0.32, r * 0.1); octx.fill(); octx.stroke();
    octx.fillStyle = '#c8a050'; octx.beginPath(); octx.ellipse(mx - r * 0.5, my - r * 0.28, r * 0.45, r * 0.16, 0, Math.PI, 0); octx.fill(); octx.stroke(); octx.fillStyle = '#6a9a3a'; octx.beginPath(); octx.ellipse(mx + r * 0.4, my - r * 0.25, r * 0.3, r * 0.12, 0, Math.PI, 0); octx.fill(); octx.stroke();
    if (c.prop === 'tray') spoon2D(mx + r * 0.6, my - r * 0.1, 0.1, r * 1.3); }
  if (c.prop === 'spoonslide') spoon2D(hR.x, hR.y, -1.4, r * 1.3);
  if (c.prop === 'sock') { octx.fillStyle = '#e8e4da'; octx.beginPath(); octx.ellipse(hR.x, hR.y + r * 0.35, r * 0.3, r * 0.55, 0.2, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = '#5a3d26'; octx.beginPath(); octx.arc(hR.x, hR.y + r * 0.55, r * 0.18, 0, 7); octx.fill(); }
  if (c.prop === 'torch') { octx.fillStyle = '#222'; octx.beginPath(); octx.roundRect(hR.x - r * 0.1, hR.y - r * 0.12, r * 0.55, r * 0.24, r * 0.05); octx.fill(); octx.stroke(); }
  if (c.prop === 'baton') { octx.strokeStyle = '#111'; octx.lineWidth = r * 0.16; octx.beginPath(); octx.moveTo(P.pel.x + r * 0.2, P.pel.y); octx.lineTo(P.pel.x + r * 0.35, P.pel.y + r * 1.2); octx.stroke(); }
  if (c.prop === 'clip') { octx.fillStyle = '#8a6440'; octx.beginPath(); octx.roundRect(hR.x - r * 0.3, hR.y - r * 0.5, r * 0.6, r * 0.8, r * 0.05); octx.fill(); octx.stroke(); octx.fillStyle = '#fff'; octx.fillRect(hR.x - r * 0.22, hR.y - r * 0.38, r * 0.44, r * 0.6); }
  if (c.dirt) { for (const f of [P.fL, P.fR]) { octx.fillStyle = 'rgba(90,60,35,.95)'; octx.beginPath(); octx.ellipse(f.x, f.y - r * 0.05, r * 0.32, r * 0.16, 0, 0, 7); octx.fill(); } }
  if (c.flash) { octx.fillStyle = 'rgba(255,255,255,.95)'; for (const s of [-1, 1]) { octx.beginPath(); octx.arc(H0.x + s * r * 1.4, H0.y - r * 0.6, r * 0.12, 0, 7); octx.fill(); } octx.fillStyle = 'rgba(120,200,255,.9)'; octx.beginPath(); octx.ellipse(H0.x + r * 0.7, H0.y - r * 0.2, r * 0.1, r * 0.2, 0, 0, 7); octx.fill(); }
  octx.restore(); };

// ---------- 2D fx ----------
function drawFx(t) { for (const f of fx) drawFx1(f, t); }
function drawFx1(f, t = T_) { { const [kind] = f;
  if (kind === 'bars' && f[1] > 0) { octx.save(); octx.globalAlpha = f[1]; octx.strokeStyle = '#121316'; for (let i = 0; i < 14; i++) { const x = CUR.x0 - 1.3 + i * 0.19 + (i > 5 ? CELL.door.position.x : 0); const a = scrW(x, 0, CF), b = scrW(x, CH, CF); octx.lineWidth = Math.max(4, 0.045 * kAt(a)); octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.stroke();
    octx.strokeStyle = 'rgba(160,170,185,.35)'; octx.lineWidth = Math.max(1, 0.01 * kAt(a)); octx.beginPath(); octx.moveTo(a.x - 0.01 * kAt(a), a.y); octx.lineTo(b.x - 0.01 * kAt(a), b.y); octx.stroke(); octx.strokeStyle = '#121316'; } octx.restore(); }
  if (kind === 'debris') { const [, x, y, z, tt] = f; octx.save(); for (let i = 0; i < 10; i++) { const p = (tt * 1.6 + rnd(i)) % 1; const q = scrW(CUR.x0 + x + (rnd(i + 3) - 0.5) * 0.3, y - p * y + 0.02, z + p * 0.25); octx.globalAlpha = 1 - p * 0.5; octx.fillStyle = i % 2 ? '#6a4a30' : '#9a7a58'; octx.beginPath(); octx.arc(q.x, q.y, (0.008 + 0.01 * rnd(i + 5)) * kAt(q), 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'trickle') { const [, c, tt] = f; c.root.updateMatrixWorld(true); const s = []; c.legs.L.foot.getWorldPosition(V3); octx.save(); for (let i = 0; i < 14; i++) { const p = (tt * 2.2 + i / 14) % 1; const q = scrW(V3.x - p * 0.35, Math.max(0.005, 0.2 - p * 0.25), V3.z + 0.05); octx.fillStyle = '#6a4a30'; octx.globalAlpha = 0.9; octx.beginPath(); octx.arc(q.x, q.y, Math.max(1.5, 0.008 * kAt(q)), 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'stomp') { const [, c, tt] = f; c.legs.R.foot.getWorldPosition(V3); const q = scrW(V3.x, 0.01, V3.z); const k = kAt(q); octx.save(); octx.globalAlpha = 0.5; octx.fillStyle = '#5a3d26'; octx.beginPath(); octx.ellipse(q.x, q.y, 0.12 * k, 0.025 * k, 0, 0, 7); octx.fill(); octx.restore(); }
  if (kind === 'tag') { const q = scrW(CUR.x0 + f[2], f[3], f[4]); text(f[1], q.x, q.y - 40, 30, 900, '#fff', 3, 1, 'center', 'rgba(0,0,0,.95)'); octx.save(); octx.strokeStyle = '#fff'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y - 22); octx.lineTo(q.x, q.y); octx.stroke(); octx.restore(); }
  if (kind === 'spoons') { const lt = f[1]; const q = scrW(CUR.x0 - 1.05, 0.33, -0.1); const k = kAt(q); for (let i = 0; i < 15; i++) spoon2D(q.x - 0.18 * k + (i % 3) * 0.04 * k, q.y - i * 0.012 * k, -0.05 + 0.05 * Math.sin(i), 0.35 * k * (0.7 + 0.3 * (i % 2)), i % 4 === 1);
    text('15 WORN-OUTS SPOONS', q.x, q.y - 0.32 * k, 30, 900, '#fff', 3, prog(lt, 0.2, 0.4), 'center', 'rgba(0,0,0,.95)'); }
  if (kind === 'search') { const tt = f[1]; const lx = YARD.x0 - 5.0, q0 = scrW(lx, 5.4, -6.0); const tx = YARD.x0 + 1.5 + 3 * Math.sin(tt * 0.9), q1 = scrW(tx, 0, -1.5); const k = kAt(q1); if (![q0.x, q0.y, q1.x, q1.y].every(Number.isFinite)) return;
    octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createLinearGradient(q0.x, q0.y, q1.x, q1.y); gr.addColorStop(0, 'rgba(255,245,210,.5)'); gr.addColorStop(1, 'rgba(255,245,210,.15)'); octx.fillStyle = gr; octx.beginPath(); octx.moveTo(q0.x, q0.y); octx.lineTo(q1.x - 0.9 * k, q1.y); octx.lineTo(q1.x + 0.9 * k, q1.y); octx.fill(); octx.restore(); }
  if (kind === 'beam') { const [, c, tgt] = f; c.root.updateMatrixWorld(true); c.arms.R.hand.getWorldPosition(V3); const a = scrW(V3.x, V3.y, V3.z), b = scrW(CUR.x0 + tgt[0], tgt[1], tgt[2]); const k = kAt(b); if (![a.x, a.y, b.x, b.y].every(Number.isFinite) || Math.hypot(b.x - a.x, b.y - a.y) < 1) return;
    octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createLinearGradient(a.x, a.y, b.x, b.y); gr.addColorStop(0, 'rgba(255,250,220,.75)'); gr.addColorStop(1, 'rgba(255,250,220,.22)'); octx.fillStyle = gr; const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; const w = 0.35 * k;
    octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x + nx * w, b.y + ny * w); octx.lineTo(b.x - nx * w, b.y - ny * w); octx.fill(); octx.fillStyle = 'rgba(255,250,220,.35)'; octx.beginPath(); octx.ellipse(b.x, b.y, w, w * 0.55, Math.atan2(dy, dx), 0, 7); octx.fill(); octx.restore(); }
  if (kind === 'dark') { const g = octx.createRadialGradient(W * 0.45, H * 0.5, H * 0.15, W * 0.5, H * 0.5, H * 0.7); g.addColorStop(0, 'rgba(0,0,15,0)'); g.addColorStop(1, 'rgba(0,0,15,.55)'); octx.fillStyle = g; octx.fillRect(0, 0, W, H); }
  if (kind === 'zoomshoe') { hero.root.updateMatrixWorld(true); hero.legs.L.foot.getWorldPosition(V3); const q = scrW(V3.x, V3.y, V3.z); const k = kAt(q); octx.save(); octx.strokeStyle = RED; octx.lineWidth = 6; octx.shadowColor = RED; octx.shadowBlur = 16; octx.beginPath(); octx.arc(q.x, q.y, 0.22 * k * (1 + 0.08 * Math.sin(T_ * 12)), 0, 7); octx.stroke(); octx.restore(); text('DIRT ON HIS SHOE.', q.x, q.y + 0.3 * k + 30, 38, 900, '#fff', 3, 1, 'center', 'rgba(0,0,0,.95)'); }
  if (kind === 'ventSpoons') { const P = (y, z) => scrW(CELL.x0 + 1.39, y, z); const c0 = P(1.84, 0.27), c1 = P(1.84, 0.63), c2 = P(1.66, 0.63), c3 = P(1.66, 0.27); const k = kAt(P(1.75, 0.45));
    octx.save(); octx.beginPath(); octx.moveTo(c0.x, c0.y); octx.lineTo(c1.x, c1.y); octx.lineTo(c2.x, c2.y); octx.lineTo(c3.x, c3.y); octx.closePath(); octx.fillStyle = '#0b0c0e'; octx.fill(); octx.clip();
    for (let i = 0; i < 5; i++) { const q = P(1.72 + 0.015 * (i % 2), 0.32 + i * 0.065); spoon2D(q.x, q.y, -1.2 + 0.15 * i, 0.15 * k, i === 3); }
    octx.strokeStyle = '#a4aab0'; octx.lineWidth = Math.max(3, 0.018 * k); for (let i = 0; i <= 6; i++) { const a = P(1.84 - i * 0.03, 0.27), b = P(1.84 - i * 0.03, 0.63); octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.stroke(); } octx.restore();
    text('SPOONS IN THE VENT', W / 2, H * 0.64, 40, 900, '#fff', 3, 1, 'center', 'rgba(0,0,0,.95)'); }
  if (kind === 'bell') { const tt = f[1]; if (tt > 33.6) { const a = 0.5 + 0.5 * Math.sin(tt * 20); overlay('#ff1020', 0.12 * a); } }
  if (kind === 'sand') { const [, x, tt] = f; octx.save(); for (let i = 0; i < 40; i++) { const p = (tt * 1.5 + rnd(i)) % 1; const q = scrW(TUN.x0 + x - 0.6 + rnd(i + 2) * 1.6, 0.68 - p * 0.66, (rnd(i + 4) - 0.5) * 0.6); octx.fillStyle = '#b08a60'; octx.globalAlpha = 0.85; octx.fillRect(q.x, q.y, 3, 3 + 6 * p); } octx.restore();
    text('STEP', W * 0.3 + 30 * Math.sin(tt * 3), H * 0.32, 44, 900, 'rgba(255,255,255,.75)', 6, 0.5 + 0.5 * Math.sin(tt * 6), 'center', 'rgba(0,0,0,.9)'); }
  if (kind === 'sparks') { const [, x, tt] = f; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const p = (tt * 4 + rnd(i)) % 1; const q = scrW(TUN.x0 + x - p * (0.2 + rnd(i) * 0.4), 0.4 + (rnd(i + 3) - 0.5) * 0.3 + p * 0.2, 0.1); octx.globalAlpha = 1 - p; octx.fillStyle = '#ffd070'; octx.beginPath(); octx.arc(q.x, q.y, 3, 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'snap') { const [, x, tt] = f; const q = scrW(TUN.x0 + x, 0.45, 0.1); text('SNAP.', q.x, q.y - 90, 64, 900, '#fff', 4, 1 - prog(tt, 44.8, 45.0), 'center', 'rgba(0,0,0,.95)'); }
  if (kind === 'crack') { const [, x, n] = f; const q = scrW(TUN.x0 + x - 0.38, 0.45, 0.2); const k = kAt(q); octx.save(); octx.strokeStyle = '#ffdca0'; octx.shadowColor = '#ff8030'; octx.shadowBlur = 14; octx.lineWidth = 3;
    for (let i = 0; i < Math.min(n, 8); i++) { let px = q.x, py = q.y; octx.beginPath(); octx.moveTo(px, py); const a = rnd(i * 3) * 6.28; for (let s = 0; s < 4; s++) { px += Math.cos(a + (rnd(i + s) - 0.5)) * 0.08 * k; py += Math.sin(a + (rnd(i + s + 7) - 0.5)) * 0.08 * k; octx.lineTo(px, py); } octx.stroke(); } octx.restore(); }
  if (kind === 'rain') { const tt = f[1]; octx.save(); octx.strokeStyle = 'rgba(200,215,255,.45)'; octx.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = (rnd(i) * W * 1.2 + tt * 300) % (W * 1.2) - W * 0.1, y = (rnd(i + 5) * H + tt * 2600 * (0.8 + 0.4 * rnd(i + 9))) % H; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 10, y + 46); octx.stroke(); } octx.restore(); }
  if (kind === 'brokenFloor') { const q = scrW(CELL.x0 + 0.3, 0.01, -1.2); spoon2D(q.x, q.y, 0.3, 0.25 * kAt(q), true); }
  if (kind === 'puddles') { const tt = f[1]; octx.save(); octx.strokeStyle = 'rgba(200,215,255,.5)'; octx.lineWidth = 2; for (let i = 0; i < 22; i++) { const p = (tt * 1.7 + rnd(i)) % 1; const q = scrW(OUTS.x0 - 2 + rnd(i + 3) * 4, 0.01, -1 + rnd(i + 5) * 3); const k = kAt(q); octx.globalAlpha = 1 - p; octx.beginPath(); octx.ellipse(q.x, q.y, p * 0.12 * k, p * 0.035 * k, 0, 0, 7); octx.stroke(); } octx.restore(); }
} }
function drawBubbles() { if (CLEAN) return; for (const [c, s, col, a] of bubbles) { if (a <= 0 || !c.root.visible) continue; const q = scr(c.neck, 0, 0.42, 0); octx.save(); octx.globalAlpha = a; octx.font = `900 36px ${FONT}`; const w = octx.measureText(s).width + 44; const x = clamp(q.x, w / 2 + 20, W - w / 2 - (TT ? 160 : 20)), y = clamp(q.y - 30, TT ? 560 : 420, H * 0.72);
  octx.fillStyle = 'rgba(255,255,255,.96)'; octx.strokeStyle = DARK; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(x - w / 2, y - 34, w, 64, 26); octx.fill(); octx.stroke(); octx.beginPath(); octx.moveTo(x - 12, y + 28); octx.lineTo(clamp(q.x, x - 40, x + 40), y + 52); octx.lineTo(x + 12, y + 28); octx.fill(); octx.stroke();
  octx.fillStyle = '#111'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, x, y); octx.restore(); } }
function pill(label, y, col, alpha = 1, scale = 1, fs = 52) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '4px'; const w = octx.measureText(label).width + 80;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function susMeter(t, y, a) { if (a <= 0) return; const s = susAt(t); const col = s < 0.4 ? '#3ddc84' : s < 0.7 ? '#ffc83a' : '#ff2a3d'; const blink = s > 0.85 ? 0.55 + 0.45 * Math.sin(t * 22) : 1; const w = 420, x0 = W / 2 - w / 2 + 40;
  octx.save(); octx.globalAlpha = a; octx.translate(x0 - 62, y); octx.strokeStyle = col; octx.fillStyle = col; octx.lineWidth = 4; octx.beginPath(); octx.moveTo(-26, 0); octx.quadraticCurveTo(0, -24, 26, 0); octx.quadraticCurveTo(0, 24, -26, 0); octx.stroke(); octx.beginPath(); octx.arc(0, 0, 8, 0, 7); octx.fill(); octx.restore();
  octx.save(); octx.globalAlpha = a; octx.fillStyle = 'rgba(0,0,0,.65)'; octx.strokeStyle = 'rgba(255,255,255,.5)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x0, y - 14, w, 28, 14); octx.fill(); octx.stroke();
  octx.globalAlpha = a * blink; octx.fillStyle = col; octx.shadowColor = col; octx.shadowBlur = 16; octx.beginPath(); octx.roundRect(x0 + 3, y - 11, Math.max(22, (w - 6) * s), 22, 11); octx.fill(); octx.restore();
  text('SUSPICION', x0 + w + 20, y + 1, 22, 900, col, 3, a, 'left', 'rgba(0,0,0,.9)'); }
function cap(s, a, y, col = '#fff', size = 46) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : 'rgba(0,0,0,.95)'); }

window.renderFrame = function (t) {
  T_ = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const cam = story(t);
  let shk = 0.04 * pulse(t, 0.05, 0.25) + 0.05 * pulse(t, D1, 0.3) + 0.09 * pulse(t, D2, 0.4) + 0.03 * pulse(t, 44.6, 0.2); if (t > 51 && t < D2) shk += 0.025 * pulse((t - 51) % 0.5, 0, 0.1); if (t > 38.4 && t < 40.4) shk += 0.012; const kk = Math.floor(t * 60);
  const zf = cam.zf || 1; cam.cp = cam.cp.map((v, i) => cam.look[i] + (v - cam.look[i]) * zf); ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = CUR === OUTS ? 0.6 : 0.4; composer.render(); HH = H; OFFY = 0; octx.drawImage(renderer.domElement, 0, 0, W, H);
  if (CUR === CELL && camera.position.z > CF + 0.05) { const vis = ALL.filter(c => c.root.visible), inC = vis.filter(c => c.root.position.z < CF), outC = vis.filter(c => c.root.position.z >= CF);
    drawSticks(inC, null, t); if (!fx.some(f => f[0] === 'bars')) drawFx1(['bars', 1]); drawSticks(outC, null, t); }
  else if (hero.clipHole) { const e = scrW(OUTS.x0, 0, 0.42); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks(ALL, null, t); octx.restore(); }
  else drawSticks(ALL, null, t);
  drawFx(t); drawBubbles();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  if (t > 45.2 && t < 51) overlay('#000', 0.25 * prog(t, 45.2, 49));
  if (t > 51 && t < 54.78) { const bu = prog(t, 51, 54.78); const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
  if (!CLEAN) { const tg = octx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(0,0,0,.65)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 620);
    const hy = TT ? 230 : 160, cy = hy + 190; const pre = t < D1;
    if (t < D2) pill(pre && t < 3 ? 'SENTENCE: 20 YEARS' : `DAY ${dayAt(t)}`, hy, t > 43 ? RED : null, prog(t, 0.05, 0.3), 1 + 0.12 * pulse(t, D1, 0.3) + 0.15 * pulse(t, 0.05, 0.3), 48);
    else pill('ESCAPED', hy, RED, prog(t, D2, D2 + 0.2) * (1 - prog(t, 59.0, 59.4)), lerp(1.35, 1, easeOut(prog(t, D2, D2 + 0.35))), 52);
    susMeter(t, hy + 92, prog(t, D1 - 0.2, D1) * (1 - prog(t, 54.78, 55)));
    if (t > 43 && t < 54.78) text(`ROLL CALL IN ${Math.max(0, Math.ceil(5 - 5 * prog(t, 43, 54.78)))} MIN`, W / 2, hy + 140, 30, 900, RED, 4, prog(t, 45.4, 45.7) * (0.7 + 0.3 * Math.sin(t * 8)), 'center', REDA(.8));
    cap('THEY GAVE HIM 20 YEARS.', win(t, 0.4, 2.9), cy + 40);
    cap('HE KEPT ONE SPOON.', win(t, 3.1, 4.95), cy + 40);
    cap('AND STARTED DIGGING.', win(t, 5.3, 7.75), cy + 40, RED);
    const mcap = ['EVERY NIGHT. ONE SPOON.', 'DIRT IN HIS SOCKS.', 'EMPTIED IT IN THE YARD.', 'SMILE AT ROLL CALL.', 'A DUMMY IN HIS BED.', 'HE NEVER SKIPPED A NIGHT.', 'FLUSH THE REST.', 'NOBODY NOTICED.'];
    if (t >= D1 && t < 20) { const b = mb(t), lt = t - D1 - b * BEAT; cap(mcap[b], prog(lt, 0, 0.12) * (1 - prog(lt, BEAT - 0.12, BEAT)), cy + 50, b === 7 ? RED : '#fff', 46); }
    cap('CELL SEARCH.', win(t, 20.1, 22.4), cy + 50, '#fff', 50); cap('NIGHT CHECK.', win(t, 24.1, 25.6), cy + 50, '#fff', 50);
    cap('HIS CELLMATE SAW THE DIRT...', win(t, 28.1, 29.6), cy + 50, '#fff', 44); cap('...AND HANDED HIM HIS SPOON.', win(t, 29.7, 31.45), cy + 50, '#fff', 44);
    cap('TOO CLOSE.', win(t, 32.4, 33.6), cy + 50, RED, 56);
    cap('ONE SPOON AT A TIME.', win(t, 35.3, 38.2), cy + 50, '#fff', 48); cap('GUARDS RIGHT ABOVE HIM.', win(t, 38.4, 40.6), cy + 50, '#fff', 46); cap('KEEP GOING.', win(t, 40.8, 42.9), cy + 50, '#fff', 50);
    cap('THEN HE HIT ROCK.', win(t, 43.2, 45.0), cy + 50, '#fff', 50); cap('THE SPOON BROKE.', win(t, 45.3, 48.0), cy + 50, RED, 50); cap('300 DAYS FOR NOTHING?', win(t, 48.2, 50.9), cy + 50, '#fff', 46);
    cap('300 DAYS. NOBODY NOTICED.', win(t, 58.2, 59.4), cy + 50, RED, 46); }
  overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35));
  overlay('#000', Math.max(prog(t, 59.2, 60), t < 0.08 ? 1 - t / 0.08 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
