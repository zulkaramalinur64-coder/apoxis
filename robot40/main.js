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
// ================= ROBOT CITY — a giant robot walks through the city and grabs people. 40 s =================
const D1 = 5, D2 = 33, END = 40;
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.2, q.w.distanceTo(camera.position)));
const V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3();
const win = (t, a, b, f = 0.2) => prog(t, a, a + f) * (1 - prog(t, b - f, b));
let T_ = 0;
const M = (c, r = 0.8, f = false, ex = {}) => std(c, r, 0, { flatShading: f, ...ex });
const MET = (c, r = 0.45, m = 0.7, ex = {}) => std(c, r, m, ex);
const EM = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });

// ---------- layout ----------
const ST0 = 74, ST1 = 80, LOW = -3;            // stairs down to the lower plaza
const GATEX = 100, BB0 = 108, BB1 = 128, CAT = 3;   // shutter gate, billboard catwalk (x range, height)
const TRX = 134, TUNZ = 34;                     // train track (runs along z) and the tunnel mouth
function gY(x) { if (x < ST0) return 0; if (x < ST1) return lerp(0, LOW, (x - ST0) / (ST1 - ST0)); return LOW; }

// ---------- textures ----------
const TX = (w, h, f, rep) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const speck = (g, w, h, n, a = 0.2) => { for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const cracks = (g, w, h, n, col) => { g.strokeStyle = col; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } };
const roadTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#3a3b3f'; g.fillRect(0, 0, w, h); speck(g, w, h, 90000, 0.22); cracks(g, w, h, 30, 'rgba(15,15,15,.6)');
  for (let i = 0; i < 25; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(10,10,12,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.fillStyle = '#e8e2d0'; for (const z of [0.375, 0.625]) for (let x = 0; x < w; x += 128) g.fillRect(x, z * h - 4, 70, 8); g.fillStyle = '#e8b830'; g.fillRect(0, h / 2 - 12, w, 7); g.fillRect(0, h / 2 + 5, w, 7);
  g.fillStyle = '#e8e2d0'; g.fillRect(0, 60, w, 8); g.fillRect(0, h - 68, w, 8); }, [0.04, 1]);
const walkTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#8a8680'; g.fillRect(0, 0, w, h); speck(g, w, h, 30000, 0.2); g.strokeStyle = 'rgba(40,38,34,.6)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } cracks(g, w, h, 6, 'rgba(40,40,40,.4)'); }, [1, 1]);
const concTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#7a7670'; g.fillRect(0, 0, w, h); speck(g, w, h, 40000, 0.25); for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(30,28,24,${Math.random() * 0.25})`; g.fillRect(Math.random() * w, 0, 3 + Math.random() * 10, h); } g.font = '900 90px Inter'; g.fillStyle = 'rgba(200,60,160,.55)'; g.fillText('RUN', 60, 300); });
function facade(seed, base, lit) { return canvasTex(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, 0.15); const cols = 4 + (seed % 3), rows = 14; const cw = w / cols, rh = h / rows;
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) { const on = rnd(seed * 31 + r * 7 + c) < lit; g.fillStyle = on ? ['#ffd890', '#ffe8b8', '#ffb860', '#bfe0ff'][(r + c + seed) % 4] : '#1c2230'; g.fillRect(c * cw + cw * 0.18, r * rh + rh * 0.2, cw * 0.64, rh * 0.6); if (!on) { g.fillStyle = 'rgba(140,170,220,.25)'; g.fillRect(c * cw + cw * 0.18, r * rh + rh * 0.2, cw * 0.3, rh * 0.25); } }
  g.fillStyle = 'rgba(0,0,0,.35)'; for (let r = 1; r < rows; r++) g.fillRect(0, r * rh + rh * 0.82, w, 3); }); }
function emisFacade(tex) { const c = tex.image; const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; const g = e.getContext('2d'); g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, e.width, e.height); for (let i = 0; i < d.data.length; i += 4) { const lum = d.data[i] * 0.3 + d.data[i + 1] * 0.5 + d.data[i + 2] * 0.2; if (lum < 150) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; } } g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; return t; }
const signTex = (s, bg, fg) => canvasTex(512, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.shadowColor = fg; g.shadowBlur = 18; g.fillText(s, w / 2, h / 2 + 6); });
const bbTex = canvasTex(1024, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a7bd8'); gr.addColorStop(1, '#7ad0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(w * 0.82, h * 0.42, 90, 0, 7); g.fill(); g.fillStyle = '#f6d28a'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = '#2c8a5a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(80 + i * 60, h * 0.72, 40, 14, 0, 0, 7); g.fill(); }
  g.font = '900 120px Inter'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 10; g.fillText('RELAX.', 60, 150); g.font = '900 70px Inter'; g.fillText('TRY TOMORROW.', 64, 240); });
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1e44'); gr.addColorStop(0.45, '#8a4a6a'); gr.addColorStop(0.72, '#f08a50'); gr.addColorStop(1, '#ffc880'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ---------- helpers ----------
const at = (mesh, x, y, z, sh = true) => { mesh.position.set(x, y, z); mesh.castShadow = sh; mesh.receiveShadow = true; scene.add(mesh); return mesh; };
const bx = (w, h, d, mat, x, y, z, sh = true) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, sh);
function cylBetween(a, b, r0, r1, mat, seg = 10, par = scene) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function instance(geo, mat, list, sh = false) { const im = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[4] || 0, p[3] || 0, p[5] || 0); const s = p[6] || 1; o.scale.set(s * (p[8] || 1), s * (p[7] || 1), s * (p[9] || 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = sh; im.receiveShadow = true; scene.add(im); return im; }
const R = i => rnd(i * 1.37 + 0.11);

// ---------- ground: upper street, stairs, lower plaza ----------
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(130, 12), M(0xffffff, 0.9, false, { map: roadTex })); road.material.map.repeat.set(130 / 32, 1); road.rotation.x = -Math.PI / 2; road.position.set(ST0 - 65, 0, 0); road.receiveShadow = true; scene.add(road);
  bx(130, 3, 60, M(0x5a5650, 0.9, false, { map: concTex }), ST0 - 65, -1.5 - 0.001, 0).material.map.repeat.set(6, 1);
  for (const z of [-7.6, 7.6]) { const s = bx(130, 0.18, 3.2, M(0xffffff, 0.9, false, { map: walkTex.clone() }), ST0 - 65, 0.09, z); s.material.map.needsUpdate = true; s.material.map.repeat.set(40, 1); bx(130, 0.2, 0.2, M(0x9a958c), ST0 - 65, 0.1, z - Math.sign(z) * 1.6); }
  const low = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), M(0xffffff, 0.9, false, { map: walkTex.clone() })); low.material.map.needsUpdate = true; low.material.map.repeat.set(70, 45); low.rotation.x = -Math.PI / 2; low.position.set(ST0 + 125, LOW, 0); low.receiveShadow = true; scene.add(low);
  for (let k = 0; k < 12; k++) bx(0.5, 0.25, 5, M(0x8a857c, 0.9, false, { map: concTex }), ST0 + 0.25 + k * 0.5, -0.125 - k * 0.25, 0.4);
  for (let k = 0; k < 12; k++) bx(0.5, 3 - k * 0.25, 5, M(0x6a665e), ST0 + 0.25 + k * 0.5, LOW + (3 - k * 0.25) / 2 - 0.01, 0.4).castShadow = false;
  cylBetween([ST0 - 0.2, 0.95, 2.3], [ST1 + 0.4, LOW + 0.95, 2.3], 0.05, 0.05, MET(0xb8bcc2, 0.3, 0.9), 8); for (let k = 0; k <= 6; k++) cylBetween([ST0 + k, -k * 0.5, 2.3], [ST0 + k, -k * 0.5 + 0.95, 2.3], 0.035, 0.035, MET(0x8a8e94), 6);
  bx(0.5, 1.0, 12.9, M(0x8a857c), ST0, 0.5, -8.55); bx(0.5, 1.0, 12.1, M(0x8a857c), ST0, 0.5, 8.95); }
// ---------- buildings both sides ----------
const BLD = [];
function building(x, z, w, d, h, seed, y0 = 0) { const base = ['#4a4e5a', '#6a5a52', '#585e6a', '#7a6e62', '#3e4452'][seed % 5]; const tex = facade(seed, base, 0.45); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 16))); const et = emisFacade(tex); et.wrapS = et.wrapT = THREE.RepeatWrapping; et.repeat.copy(tex.repeat);
  const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: et, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.7 }); const b = bx(w, h, d, m, x, y0 + h / 2, z); BLD.push(b);
  bx(w + 0.3, 0.5, d + 0.3, M(0x2a2c30), x, y0 + h + 0.25, z); if (rnd(seed) > 0.4) { cylBetween([x + w * 0.2, y0 + h, z], [x + w * 0.2, y0 + h + 2.2, z], 1, 1, M(0x6a4a34), 12); bx(2.2, 0.2, 2.2, M(0x3a2a20), x + w * 0.2, y0 + h + 2.3, z); }
  for (let k = 0; k < 3; k++) bx(1.4, 0.9, 1.2, MET(0x9a9ea4, 0.5, 0.5), x - w * 0.3 + k * 1.8, y0 + h + 0.95, z + d * 0.25);
  if (rnd(seed + 5) > 0.5) cylBetween([x - w * 0.35, y0 + h, z - d * 0.2], [x - w * 0.35, y0 + h + 6, z - d * 0.2], 0.08, 0.04, MET(0x6a6e74), 6);
  // shop front with awning + neon
  const sd = Math.sign(-z); const fz = z + sd * d / 2; const aw = bx(w * 0.8, 0.12, 1.4, M(['#c0392b', '#2a7a5a', '#2a5aa8', '#d8a020'][seed % 4]), x, y0 + 3.3, fz + sd * 0.7); aw.rotation.x = sd * 0.25;
  const glass = bx(w * 0.8, 2.6, 0.08, std(0x9ad0ff, 0.1, 0.3, { emissive: 0xffd8a0, emissiveIntensity: 0.6 }), x, y0 + 1.5, fz + sd * 0.02, false);
  const label = ['NOODLES', 'OPEN 24/7', 'COFFEE', 'PIZZA', 'GYM', 'MARKET', 'BOOKS', 'TACOS'][seed % 8]; const st = signTex(label, '#111', ['#ff4ab8', '#40e8ff', '#ffe040', '#7aff6a'][seed % 4]); const sg = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.55, w * 0.17), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })); sg.position.set(x, y0 + 4.4, fz + sd * 0.06); sg.rotation.y = sd > 0 ? 0 : Math.PI; scene.add(sg);
  return b; }
for (let i = 0; i < 13; i++) { const w = 9 + R(i) * 6; building(-58 + i * 10.4, -15 - R(i + 1) * 2, w - 0.6, 10, 16 + R(i + 2) * 40, i); building(-58 + i * 10.4 + 4, 15 + R(i + 3) * 2, w - 0.6, 10, 14 + R(i + 4) * 36, i + 20); }
for (let i = 0; i < 12; i++) { const bxx = ST1 + 4 + i * 11; if (Math.abs(bxx - TRX) > 8) building(bxx, -22 - R(i + 40) * 6, 10, 10, 18 + R(i + 41) * 40, i + 40, LOW); if (i < 3 || i > 6) building(ST1 + 4 + i * 11, 24 + R(i + 42) * 4, 10, 10, 14 + R(i + 43) * 30, i + 60, LOW); }
for (let i = 0; i < 30; i++) { const b = bx(12 + R(i) * 10, 40 + R(i + 1) * 70, 12, M(0x2a2236), -60 + i * 9, 20, -70 - R(i + 2) * 30, false); b.position.y = b.geometry.parameters.height / 2 - 3; }
// street furniture: lamps, lights, hydrants, bins, trees, bus stop, cones
const LAMPM = EM(0xffd890, 3.5);
for (let i = 0; i < 12; i++) for (const z of [-8.8, 8.8]) { const x = -55 + i * 11 + (z > 0 ? 5 : 0); cylBetween([x, 0, z], [x, 6.5, z], 0.09, 0.07, MET(0x2a2c30), 8); cylBetween([x, 6.4, z], [x, 6.6, z * 0.86], 0.05, 0.05, MET(0x2a2c30), 6); bx(0.8, 0.18, 0.4, LAMPM, x, 6.5, z * 0.86); }
for (let i = 0; i < 10; i++) { const x = -50 + i * 12, z = i % 2 ? -7.2 : 7.2; if (i % 3 === 0) { cylBetween([x, 0, z], [x, 0.55, z], 0.14, 0.12, M(0xc0302a)); at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 6), M(0xc0302a)), x, 0.6, z); } else { bx(0.55, 0.9, 0.55, M(0x2a5a3a), x, 0.45, z); } }
for (let i = 0; i < 8; i++) { const x = -45 + i * 14, z = i % 2 ? 7.4 : -7.4; bx(1.6, 0.6, 1.6, M(0x7a746a), x, 0.3, z); cylBetween([x, 0.6, z], [x, 2.6, z], 0.1, 0.08, M(0x4a3a2a), 6); for (let k = 0; k < 4; k++) at(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), M([0x3a6a2a, 0x4a7a32][k % 2], 0.9, true)), x + (R(i + k) - 0.5) * 0.8, 3.1 + R(k + i) * 0.6, z + (R(k + i + 2) - 0.5) * 0.8).scale.setScalar(0.8 + R(i * k) * 0.4); }
for (const [x, z] of [[8, -6.3], [44, 6.3], [-22, 6.3]]) { cylBetween([x, 0, z], [x, 5.2, z], 0.08, 0.08, MET(0x2a2c30), 6); cylBetween([x, 5.2, z], [x, 5.2, z * 0.4], 0.06, 0.06, MET(0x2a2c30), 6); const tl = bx(0.35, 1.0, 0.35, M(0x1a1a1c), x, 4.8, z * 0.4); for (const [k, c] of [[0, 0xff3030], [1, 0xffb020], [2, 0x30ff70]]) bx(0.22, 0.22, 0.05, EM(c, k === 0 ? 3 : 0.2), x + 0.18, 5.15 - k * 0.32, z * 0.4); }
for (let i = 0; i < 16; i++) { const x = ST1 + 2 + R(i + 80) * 26, z = -6 + R(i + 81) * 14; if (Math.abs(z) < 1.6) continue; at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 8), M(0xff6a1a)), x, LOW + 0.3, z); }
// crosswalk
for (let i = 0; i < 8; i++) bx(0.6, 0.012, 9, M(0xe8e2d0), 26 + i * 1.1, 0.006, 0, false);

// ---------- cars ----------
const CARS = [];
function car(x, z, col, ry = 0, y0 = 0, opts = {}) { const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; scene.add(g); const body = MET(col, 0.35, 0.55), glass = std(0x1a2a3a, 0.1, 0.5);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(4.2, 0.7, 1.8), body, 0, 0.6, 0); add(new THREE.BoxGeometry(2.3, 0.62, 1.62), glass, -0.2, 1.24, 0); add(new THREE.BoxGeometry(2.1, 0.08, 1.58), body, -0.2, 1.57, 0);
  for (const sx of [-1.35, 1.35]) for (const sz of [-0.85, 0.85]) { const w = add(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14), M(0x141414), sx, 0.36, sz); w.rotation.x = Math.PI / 2; }
  for (const sz of [-0.62, 0.62]) { add(new THREE.BoxGeometry(0.05, 0.16, 0.36), EM(0xfff0d0, 2.5), 2.11, 0.7, sz); add(new THREE.BoxGeometry(0.05, 0.14, 0.38), EM(0xff2020, 2), -2.11, 0.72, sz); }
  const haz = []; for (const sz of [-0.8, 0.8]) haz.push(add(new THREE.BoxGeometry(0.2, 0.1, 0.06), EM(0xffa020, 0), 1.9, 0.75, sz * 1.13));
  const c = { g, haz, x, z, y0 }; CARS.push(c); return c; }
const CCOL = [0xc0392b, 0x2a5aa8, 0xe8e8e8, 0x2a2a2e, 0xd8a020, 0x3a7a5a, 0x8a8e94, 0x6a2a6a];
// parked + traffic on the upper street
for (let i = 0; i < 10; i++) car(-50 + i * 9.5 + R(i) * 2, i % 2 ? 4.9 : -4.9, CCOL[i % 8], i % 2 ? 0 : Math.PI);
const CARA = car(17, 3.4, 0x2a5aa8);               // A hides in this one
const CRUSH = car(-15, 0.3, 0xd8a020, Math.PI);   // the robot's crushing step lands on it (moved after the step table is built)
// traffic jam: lane z=0 (roof hopping) + lane z=3.4
const JAM = [44, 49, 54, 59, 64];
JAM.forEach((x, i) => car(x, 0, CCOL[(i + 2) % 8], 0)); [43, 48.5, 53.5, 58.5, 63.5].forEach((x, i) => car(x, 3.4, CCOL[(i + 5) % 8], 0));
for (let i = 0; i < 3; i++) car(-48 + i * 7, -3.4, CCOL[(i + 1) % 8], Math.PI);   // a few on the open lane far behind
// skateboard
const SKATE = new THREE.Group(); { const d = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.24), M(0xd83a2a)); d.castShadow = true; SKATE.add(d); for (const sx of [-0.28, 0.28]) for (const sz of [-0.09, 0.09]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), M(0xf0e8d0)); w.rotation.x = Math.PI / 2; w.position.set(sx, -0.05, sz); SKATE.add(w); } } scene.add(SKATE);
// shutter gate on a parking garage frame
const GATE = new THREE.Group(); scene.add(GATE); { bx(0.6, 4.2, 0.6, M(0x5a5650, 0.9, false, { map: concTex }), GATEX, LOW + 2.1, -3.3); bx(0.6, 4.2, 0.6, M(0x5a5650, 0.9, false, { map: concTex }), GATEX, LOW + 2.1, 3.3); bx(0.8, 0.8, 7.2, M(0x5a5650, 0.9, false, { map: concTex }), GATEX, LOW + 4.4, 0);
  const sh = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 12) { g.fillStyle = 'rgba(30,30,34,.5)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y + 4, w, 2); } g.fillStyle = '#e8b830'; for (let x = -40; x < w; x += 50) { g.save(); g.translate(x, h - 30); g.rotate(-0.6); g.fillRect(0, 0, 18, 60); g.restore(); } speck(g, w, h, 3000, 0.2); });
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.9, 6.0), MET(0xffffff, 0.5, 0.6, { map: sh })); p.castShadow = true; GATE.add(p); GATE.panel = p;
  const wl = bx(0.6, 4.6, 30, M(0x6a665e, 0.9, false, { map: concTex }), GATEX, LOW + 2.3, -18.3); bx(0.6, 4.6, 30, M(0x6a665e, 0.9, false, { map: concTex }), GATEX, LOW + 2.3, 18.3); bx(0.6, 1.6, 7.2, M(0x6a665e, 0.9, false, { map: concTex }), GATEX, LOW + 5.2, 0);
  const lt = bx(0.1, 0.3, 0.3, EM(0xff3020, 0), GATEX - 0.35, LOW + 4.2, -2.8); GATE.lamp = lt; }
// billboard with a catwalk + ladder
{ const steel = MET(0x5a5e64, 0.5, 0.7); for (let x = BB0; x <= BB1; x += 5) { cylBetween([x, LOW, -1.4], [x, CAT + 6, -1.4], 0.18, 0.18, steel, 8); cylBetween([x, LOW, -1.4], [x + 2.5, CAT, -1.4], 0.08, 0.08, steel, 6); }
  bx(BB1 - BB0 - 2, 0.12, 1.5, MET(0x6a6e74, 0.5, 0.7), (BB0 + BB1) / 2 - 1.5, CAT, -0.55); for (let x = BB0; x <= BB1 - 3; x += 1) cylBetween([x, CAT, 0.18], [x, CAT + 0.95, 0.18], 0.025, 0.025, steel, 5); cylBetween([BB0, CAT + 0.95, 0.18], [BB1 - 3, CAT + 0.95, 0.18], 0.035, 0.035, steel, 6);
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(BB1 - BB0 + 2, 7.5), std(0xffffff, 0.6, 0, { map: bbTex, emissive: 0xffffff, emissiveMap: bbTex, emissiveIntensity: 0.35 })); bb.position.set((BB0 + BB1) / 2, CAT + 4.2, -1.5); bb.castShadow = true; scene.add(bb); bx(BB1 - BB0 + 2.4, 7.9, 0.2, M(0x2a2c30), (BB0 + BB1) / 2, CAT + 4.2, -1.65);
  for (let i = 0; i < 6; i++) { cylBetween([BB0 + 1 + i * 3.6, CAT + 0.3, 0.6], [BB0 + 1 + i * 3.6, CAT + 1.1, 0.4], 0.04, 0.04, steel, 5); bx(0.5, 0.3, 0.3, EM(0xfff4d0, 3), BB0 + 1 + i * 3.6, CAT + 1.1, 0.35); }
  for (let k = 0; k <= 1; k++) cylBetween([BB0 - 0.6, LOW, -0.25 + k * 0.6], [BB0 - 0.6, CAT + 0.9, -0.25 + k * 0.6], 0.035, 0.035, steel, 6); for (let y = LOW + 0.3; y < CAT + 0.8; y += 0.35) cylBetween([BB0 - 0.6, y, -0.25], [BB0 - 0.6, y, 0.35], 0.025, 0.025, steel, 5); }
// rail tracks (along z), train, tunnel portal
{ const sl = []; for (let z = -160; z < 160; z += 0.8) sl.push([TRX, LOW + 0.06, z, 0, 0, 0, 1]); instance(new THREE.BoxGeometry(3.0, 0.12, 0.3), M(0x4a3a2a), sl); for (const dx of [-0.75, 0.75]) bx(0.1, 0.14, 320, MET(0xc0c4ca, 0.3, 0.9), TRX + dx, LOW + 0.18, 0);
  bx(5, 0.15, 320, M(0x6a625a, 1, false, { map: concTex }), TRX, LOW + 0.02, 0, false);
  const hill = bx(30, 16, 40, M(0x4a4652, 0.9, false, { map: concTex }), TRX, LOW + 8, TUNZ + 20); hill.material.map.repeat.set(4, 2);
  const portal = bx(6.4, 5.6, 1.2, M(0x3a3640, 0.9, false, { map: concTex }), TRX, LOW + 2.8, TUNZ - 0.4); portal.visible = false;
  for (const dx of [-3.4, 3.4]) bx(1.0, 6, 1.4, M(0x5a5662, 0.9, false, { map: concTex }), TRX + dx, LOW + 3, TUNZ - 0.4); bx(7.8, 1.2, 1.4, M(0x5a5662, 0.9, false, { map: concTex }), TRX, LOW + 6.4, TUNZ - 0.4);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), new THREE.MeshBasicMaterial({ color: 0x050506 })); hole.position.set(TRX, LOW + 2.9, TUNZ - 0.05); scene.add(hole);
  for (let i = 0; i < 10; i++) bx(0.3, 0.2, 0.3, EM(0xffa040, 3), TRX - 2.6, LOW + 4.5, TUNZ + 3 + i * 6, false); }
const TRAIN = new THREE.Group(); scene.add(TRAIN); const NCAR = 3, CARL = 12;
{ const body = MET(0xd8dce2, 0.35, 0.6), stripe = M(0xd82a3a, 0.6), win = std(0x223344, 0.1, 0.4, { emissive: 0xfff0c8, emissiveIntensity: 0.9 });
  for (let i = 0; i < NCAR; i++) { const g = new THREE.Group(); g.position.z = -i * (CARL + 0.6); TRAIN.add(g); const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    add(new THREE.BoxGeometry(2.9, 2.9, CARL), body, 0, 1.75, 0); add(new THREE.BoxGeometry(2.92, 0.3, CARL + 0.02), stripe, 0, 1.3, 0); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(0.04, 0.8, 1.3), win, s * 1.47, 2.1, -5 + k * 2);
    add(new THREE.BoxGeometry(1.8, 0.35, 3), MET(0x8a8e94), 0, 3.37, 2); add(new THREE.BoxGeometry(0.06, 0.06, CARL), M(0x6a6e74), 0.9, 3.22, 0); for (let k = 0; k < 4; k++) { const w = add(new THREE.CylinderGeometry(0.42, 0.42, 3.1, 12), M(0x1a1a1c), 0, 0.45, -4.5 + k * 3); w.rotation.z = Math.PI / 2; }
    if (i === 0) { add(new THREE.BoxGeometry(2.6, 1.2, 0.1), std(0x223344, 0.1, 0.4, { emissive: 0x88aacc, emissiveIntensity: 0.4 }), 0, 2.4, CARL / 2 + 0.02); for (const s of [-0.8, 0.8]) add(new THREE.BoxGeometry(0.5, 0.25, 0.08), EM(0xfff4d0, 6), s, 1.1, CARL / 2 + 0.03); } } }
const HEADL = new THREE.SpotLight(0xfff4d0, 0, 60, 0.45, 0.5, 1); scene.add(HEADL, HEADL.target);
// rubble / debris on the upper street (robot damage)
for (let i = 0; i < 40; i++) { const x = -20 + R(i + 300) * 80, z = (R(i + 301) - 0.5) * 12; if (Math.abs(z) < 1.4 && x > 0) continue; at(new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + R(i + 302) * 0.35, 0), M(0x7a746a, 0.9, true)), x, 0.1, z); }
// catwalk end piece (the robot smashes it) + tunnel interior + puddle
const CATEND = new THREE.Group(); CATEND.position.set(BB1 - 3, CAT, -0.55); scene.add(CATEND);
{ const m = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 1.5), MET(0x6a6e74, 0.5, 0.7)); m.position.x = 1.75; m.castShadow = m.receiveShadow = true; CATEND.add(m);
  for (let k = 0; k <= 3; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 5), MET(0x5a5e64)); p.position.set(k * 1.1, 0.47, 0.73); CATEND.add(p); }
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.4, 6), MET(0x5a5e64)); r.rotation.z = Math.PI / 2; r.position.set(1.7, 0.95, 0.73); CATEND.add(r); }
{ const tun = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.0, 120, 18, 1, true), std(0x6a6662, 0.9, 0, { map: concTex.clone(), side: THREE.BackSide }));
  tun.material.map.needsUpdate = true; tun.material.map.repeat.set(3, 12); tun.rotation.x = Math.PI / 2; tun.position.set(TRX, LOW + 2.6, TUNZ + 60); tun.receiveShadow = true; scene.add(tun);
  bx(7.8, 0.1, 120, M(0x3a3632), TRX, LOW + 0.01, TUNZ + 60, false); }
const PUD = [5.2, 1.8];
{ const p = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), std(0x1a2030, 0.05, 0.6, { emissive: 0x302838, emissiveIntensity: 0.4 })); p.rotation.x = -Math.PI / 2; p.position.set(PUD[0], 0.012, PUD[1]); p.scale.set(1.4, 1, 0.8); scene.add(p); }

// ================= GIANT ROBOT =================
const panelTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#9aa0a6'; g.fillRect(0, 0, w, h); speck(g, w, h, 30000, 0.18);
  g.strokeStyle = 'rgba(30,32,36,.75)'; g.lineWidth = 3; for (const [x, y, ww, hh] of [[10, 10, 240, 170], [262, 10, 240, 120], [262, 142, 240, 200], [10, 192, 240, 310], [262, 354, 240, 148]]) { g.strokeRect(x, y, ww, hh); g.fillStyle = 'rgba(30,30,34,.6)'; for (const [a, b] of [[x + 10, y + 10], [x + ww - 10, y + 10], [x + 10, y + hh - 10], [x + ww - 10, y + hh - 10]]) { g.beginPath(); g.arc(a, b, 4, 0, 7); g.fill(); } }
  for (let i = 0; i < 25; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${50 + Math.random() * 20},20,${Math.random() * 0.3})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 30, 4 + Math.random() * 60, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${Math.random() * 0.25})`; g.lineWidth = 1; g.beginPath(); const x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 20); g.stroke(); }
  g.font = '900 120px Inter'; g.fillStyle = 'rgba(30,30,34,.55)'; g.fillText('07', 40, 440); });
const robMat = std(0xffffff, 0.5, 0.65, { map: panelTex }), robDark = MET(0x2a2d33, 0.5, 0.75), robAcc = std(0xe0a020, 0.5, 0.2), robGlow = EM(0x40e8ff, 3.5), robEye = EM(0x40e8ff, 4);
const UPV = new THREE.Vector3(0, 1, 0);
function rbox(par, w, h, d, mat, x, y, z, geo) { const m = new THREE.Mesh(geo || new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function rcyl(par, r0, r1, h, mat, x, y, z, rx = 0, rz = 0, seg = 10) { const m = rbox(par, 0, 0, 0, mat, x, y, z, new THREE.CylinderGeometry(r1, r0, h, seg)); m.rotation.set(rx, 0, rz); return m; }
const ROB = (() => {
  const root = new THREE.Group(); scene.add(root);
  const pelvis = new THREE.Group(); root.add(pelvis); rbox(pelvis, 2.0, 1.3, 4.0, robDark, 0, 0, 0); rbox(pelvis, 2.3, 0.9, 2.8, robMat, 0.15, 0.25, 0); rbox(pelvis, 0.1, 0.5, 2.6, robAcc, 1.32, 0.25, 0);
  for (const s of [-1, 1]) rcyl(pelvis, 0.85, 0.85, 1.0, robDark, 0, -0.2, s * 1.75, Math.PI / 2, 0, 12);
  const torso = new THREE.Group(); torso.position.y = 0.6; pelvis.add(torso);
  rcyl(torso, 1.0, 1.15, 1.8, robDark, 0, 1.0, 0, 0, 0, 12); for (let k = 0; k < 3; k++) rcyl(torso, 1.18, 1.18, 0.12, robMat, 0, 0.45 + k * 0.5, 0, 0, 0, 12);
  const chest = new THREE.Group(); chest.position.y = 3.4; torso.add(chest);
  rbox(chest, 3.0, 3.2, 4.8, robMat, 0, 0, 0); rbox(chest, 0.4, 2.3, 3.4, robMat, 1.6, 0.15, 0); rbox(chest, 2.2, 0.5, 5.0, robDark, -0.2, -1.6, 0);
  const core = rcyl(chest, 0.6, 0.6, 0.2, robGlow, 1.85, 0.35, 0, 0, Math.PI / 2, 20); rcyl(chest, 0.78, 0.78, 0.16, robDark, 1.8, 0.35, 0, 0, Math.PI / 2, 20);
  for (const s of [-1, 1]) { rbox(chest, 0.42, 0.18, 1.0, robGlow, 1.82, -0.75, s * 1.3); for (let k = 0; k < 3; k++) rbox(chest, 0.1, 0.14, 0.9, robAcc, 1.82 - k * 0, 1.2 - k * 0.0, s * (1.2 + k * 0.0)).visible = k === 0; }
  rbox(chest, 1.3, 2.7, 3.6, robDark, -2.0, 0.1, 0); for (let k = 0; k < 4; k++) rbox(chest, 0.1, 0.12, 2.8, robMat, -2.66, 1.0 - k * 0.5, 0); for (const s of [-1, 1]) rcyl(chest, 0.28, 0.24, 2.4, robDark, -2.2, 2.0, s * 1.1);
  const pads = []; for (const s of [-1, 1]) { const pd = new THREE.Group(); pd.position.set(0, 1.25, s * 2.95); chest.add(pd); rbox(pd, 2.2, 1.4, 1.7, robMat, 0, 0.2, 0); rbox(pd, 2.25, 0.3, 1.75, robAcc, 0, 0.55, 0); rcyl(pd, 0.8, 0.8, 1.0, robDark, 0, -0.4, 0, Math.PI / 2, 0, 12); pads.push(pd); }
  rcyl(chest, 0.55, 0.65, 1.0, robDark, 0.1, 2.0, 0, 0, 0, 10);
  const head = new THREE.Group(); head.position.set(0.15, 2.55, 0); chest.add(head);
  rbox(head, 1.9, 1.5, 1.9, robMat, 0, 0.6, 0); rbox(head, 0.5, 0.42, 1.6, robDark, 0.85, 0.65, 0); const visor = rbox(head, 0.12, 0.2, 1.4, robEye, 1.1, 0.68, 0); rbox(head, 1.0, 0.5, 1.5, robDark, 0.45, -0.1, 0);
  for (let k = 0; k < 4; k++) rbox(head, 0.1, 0.32, 0.1, robMat, 0.96, -0.1, -0.45 + k * 0.3); rcyl(head, 0.05, 0.03, 1.4, robDark, -0.5, 1.9, 0.6); rbox(head, 0.16, 0.16, 0.16, robGlow, -0.5, 2.6, 0.6); rbox(head, 2.0, 0.18, 0.5, robAcc, -0.1, 1.38, 0);
  const shoulderL = s => new THREE.Vector3(0, 3.4 + 1.25 - 0.4, s * 2.95);   // in torso space
  // limbs (world-space segments)
  const seg = (r0, r1, mat, sides = 8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, sides), mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const ball = (r, mat) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat); m.castShadow = true; scene.add(m); return m; };
  const plate = (w, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), mat); m.castShadow = true; scene.add(m); return m; };
  const legs = [-1, 1].map(s => ({ s, th: seg(0.8, 0.6, robDark), thP: plate(1.2, 1.25, robMat), sh: seg(0.55, 0.75, robDark), shP: plate(1.25, 1.35, robMat), kn: ball(0.78, robMat), an: ball(0.5, robDark),
    foot: (() => { const g = new THREE.Group(); scene.add(g); rbox(g, 2.8, 0.7, 1.6, robDark, 0.4, 0.35, 0); rbox(g, 1.6, 0.4, 1.5, robMat, 1.1, 0.85, 0); rbox(g, 0.4, 0.75, 1.65, robAcc, 1.75, 0.37, 0); rbox(g, 0.9, 0.5, 1.3, robMat, -0.85, 0.55, 0); return g; })() }));
  const mkHand = () => { const g = new THREE.Group(); scene.add(g); rbox(g, 1.1, 0.5, 1.3, robMat, 0.55, 0, 0); rbox(g, 0.5, 0.6, 0.9, robDark, -0.05, 0, 0); const fingers = [];
    for (const [z, len, ry] of [[-0.42, 1, 0], [0.0, 1.05, 0], [0.42, 0.95, 0], [0.75, 0.7, -0.9]]) { const f1 = new THREE.Group(); f1.position.set(z > 0.6 ? 0.35 : 1.1, -0.05, z); f1.rotation.y = ry; g.add(f1); rbox(f1, 0.6 * len, 0.3, 0.3, robDark, 0.3 * len, 0, 0); const f2 = new THREE.Group(); f2.position.x = 0.6 * len; f1.add(f2); rbox(f2, 0.5 * len, 0.27, 0.27, robMat, 0.25 * len, 0, 0); fingers.push([f1, f2]); }
    g.scale.setScalar(1.35); return { g, fingers }; };
  const arms = [-1, 1].map(s => ({ s, up: seg(0.55, 0.5, robMat), fo: seg(0.6, 0.45, robDark), foP: plate(1.0, 1.0, robMat), el: ball(0.6, robDark), hand: mkHand() }));
  return { root, pelvis, torso, chest, head, core, visor, pads, legs, arms, shoulderL };
})();
// 2-bone IK: joint between a and b with segment lengths l1,l2, bending toward pole
function ik2(a, b, l1, l2, pole, out) { const d = V4.copy(b).sub(a); let L = d.length(); const dir = d.divideScalar(L || 1); L = clamp(L, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = V5.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  out.copy(a).addScaledVector(dir, x).addScaledVector(p, h); return a.clone().addScaledVector(dir, L); }
function place(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = Math.max(0.01, a.distanceTo(b)); m.quaternion.setFromUnitVectors(UPV, V5.copy(b).sub(a).normalize()); }
function placeP(m, a, b, off, side) { place(m, a, b); m.scale.y *= 0.62; m.position.addScaledVector(side, off); }
const L1 = 4.3, L2 = 4.3, A1 = 4.6, A2 = 4.6, PELH = 7.9;
function gYz(x, z) { if (x > ST0 && x < ST1 && (z < -2.1 || z > 2.9)) return LOW; return gY(x); }

// ---------- robot path (keyframes, smoothed table) ----------
const RK = [[0, -40, -1.5], [1.2, -40, -1.5], [4.6, -21, -1.5], [5.2, -18, -1.5], [8.7, 4.5, -0.5], [9.3, 8.6, 0.3], [11.2, 9.2, 0.3], [11.6, 11, 0], [14.6, 46, -1.6], [16.8, 64, -0.5], [19.6, 84, 1], [21.8, 95.5, 2.5], [23.5, 104, 4], [27.3, 113, 5.5], [32.3, 116.5, 5.0], [33.1, 120.2, 4.0], [33.6, 120.8, 4.0], [35.9, 129.6, 29.2], [40.5, 129.7, 29.3]];
const RY = [[0, 0], [9.0, 0], [9.4, 0.25], [11.2, 0.25], [11.8, 0], [13.6, 0], [14.2, -0.15], [27, 0], [28, 0.35], [33.6, 0.3], [34.4, -1.1], [35.6, -0.9], [40.5, -0.9]];
const CRK = [[0, 0, 0], [9.0, 0, 0], [9.6, 2.0, 0.45], [10.1, 2.0, 0.45], [10.8, 0.4, 0.1], [11.4, 0, 0], [13.8, 0, 0.05], [14.4, 0.5, 0.25], [15.0, 0, 0.05], [27.3, 0, 0], [28.5, 0.2, 0.1], [32.4, 0.3, 0.12], [33.0, 1.6, 0.5], [33.6, 1.4, 0.4], [34.2, 0.3, 0.1], [35.3, 0.6, 0.2], [36.1, 2.3, 0.45], [40.5, 2.3, 0.45]];
const kf = (K, t, i) => { for (let k = K.length - 2; k >= 0; k--) if (t >= K[k][0]) { const u = prog(t, K[k][0], K[k + 1][0]); return lerp(K[k][i], K[k + 1][i], u); } return K[0][i]; };
const TD = 1 / 120, TN = Math.ceil(41.5 / TD); const BX = new Float32Array(TN), BZ = new Float32Array(TN), BR = new Float32Array(TN), BC = new Float32Array(TN), BP = new Float32Array(TN);
{ const raw = [0, 1, 2, 3, 4].map(() => new Float32Array(TN)); for (let i = 0; i < TN; i++) { const t = i * TD; raw[0][i] = kf(RK, t, 1); raw[1][i] = kf(RK, t, 2); raw[2][i] = kf(RY, t, 1); raw[3][i] = kf(CRK, t, 1); raw[4][i] = kf(CRK, t, 2); }
  const smooth = (a, n) => { for (let pass = 0; pass < 2; pass++) { const b = Float32Array.from(a); for (let i = 0; i < TN; i++) { let s = 0, c = 0; for (let k = -n; k <= n; k++) { const j = clamp(i + k, 0, TN - 1); s += b[j]; c++; } a[i] = s / c; } } return a; };
  BX.set(smooth(raw[0], 24)); BZ.set(smooth(raw[1], 24)); BR.set(smooth(raw[2], 24)); BC.set(smooth(raw[3], 12)); BP.set(smooth(raw[4], 12)); }
const tb = (arr, t) => { const f = clamp(t, 0, 41.4) / TD, i = Math.floor(f); return lerp(arr[i], arr[Math.min(TN - 1, i + 1)], f - i); };
const body = t => ({ x: tb(BX, t), z: tb(BZ, t), ry: tb(BR, t), cr: tb(BC, t), pt: tb(BP, t) });
const fwdOf = ry => [Math.cos(ry), -Math.sin(ry)], sideOf = ry => [Math.sin(ry), Math.cos(ry)];
function idealFoot(t, s) { const b = body(t); const f = fwdOf(b.ry), sd = sideOf(b.ry); return [b.x + f[0] * 0.5 + sd[0] * s * 1.9, b.z + f[1] * 0.5 + sd[1] * s * 1.9, b.ry]; }
// footstep table: forced steps (crush the car, stomp on C) + generated ones
const FORCED = [{ j: 1, t0: 3.62, t1: 4.32, lift: 3.6 }, { j: 0, t0: 13.95, t1: 14.62, lift: 5.0 }];
const STEPS = [[], []];
{ const ft = [idealFoot(0, -1), idealFoot(0, 1)]; let busy = [-1, -1];
  for (let i = 0; i < TN - 60; i++) { const t = i * TD;
    for (const f of FORCED) if (Math.abs(t - f.t0) < TD / 2) { const to = idealFoot(f.t1, f.j ? 1 : -1); STEPS[f.j].push({ t0: t, t1: f.t1, from: ft[f.j].slice(), to, lift: f.lift }); ft[f.j] = to; busy[f.j] = f.t1; }
    if (busy[0] > t || busy[1] > t) continue;
    const b0 = body(t), b1 = body(t + 0.1); const v = Math.hypot(b1.x - b0.x, b1.z - b0.z) / 0.1;
    const d = [0, 1].map(j => { const id = idealFoot(t, j ? 1 : -1); return Math.hypot(id[0] - ft[j][0], id[1] - ft[j][1]) + Math.abs(id[2] - ft[j][2]) * 2; });
    const j = d[0] > d[1] ? 0 : 1; const thr = v > 0.5 ? 1.3 : 0.6; if (d[j] < thr) continue;
    const dur = clamp(0.85 - 0.035 * v, 0.42, 0.85); const t1 = t + dur;
    if (FORCED.some(f => t1 > f.t0 - 0.03 && t < f.t1)) continue;
    const id = idealFoot(t1 + dur * 0.45, j ? 1 : -1); let lift = 1.0 + 0.22 * Math.hypot(id[0] - ft[j][0], id[1] - ft[j][1]);
    if ((ft[j][0] - GATEX) * (id[0] - GATEX) < 0) lift = 7.2;
    STEPS[j].push({ t0: t, t1, from: ft[j].slice(), to: id, lift }); ft[j] = id; busy[j] = t1; } }
const LANDINGS = [...STEPS[0], ...STEPS[1]].map(s => ({ t: s.t1, x: s.to[0], z: s.to[1], j: STEPS[0].includes(s) ? 0 : 1, big: s.lift > 3 })).sort((a, b) => a.t - b.t);
const footAt = (j, t) => { const L = STEPS[j]; let last = null; for (const s of L) { if (t < s.t0) break; last = s; } if (!last) { const f = idealFoot(0, j ? 1 : -1); return { x: f[0], z: f[1], ry: f[2], lift: 0, u: 1, sw: 0 }; }
  if (t >= last.t1) return { x: last.to[0], z: last.to[1], ry: last.to[2], lift: 0, u: 1, sw: 0 };
  const u = prog(t, last.t0, last.t1), e = ease(u); const x = lerp(last.from[0], last.to[0], e), z = lerp(last.from[1], last.to[1], e);
  return { x, z, ry: lerp(last.from[2], last.to[2], e), lift: last.lift * Math.sin(Math.PI * Math.pow(u, 0.8)), u, sw: Math.sin(Math.PI * u), pitch: 0.35 * Math.sin(Math.PI * 2 * u) * (last.lift > 3 ? 1.6 : 1) }; };
// crush car = where the forced right step lands
{ const s = STEPS[1].find(s => s.t1 === FORCED[0].t1); CRUSH.g.position.set(s.to[0] + 0.3, 0, s.to[1]); CRUSH.x = s.to[0]; CRUSH.z = s.to[1]; }
const STOMP = STEPS[0].find(s => s.t1 === FORCED[1].t1).to;     // where C gets stomped
for (const c of CARS) { c.crushT = 99; for (const L of LANDINGS) if (L.t < 34 && Math.abs(L.x - c.g.position.x) < 2.4 && Math.abs(L.z - c.g.position.z) < 1.3 && c.y0 === 0) { c.crushT = Math.min(c.crushT, L.t); } }

// robot arm targets: returns [world point, weight, curl]
const HOLD = new THREE.Vector3(), _hm = new THREE.Matrix4(), _cm = new THREE.Matrix4();
function armTarget(s, t) {
  if (s === 1 && t > 9.0 && t < 12.2) { const car = CARA.g.position; const w = prog(t, 9.0, 9.75) * (1 - prog(t, 11.75, 12.2));
    let p; if (t < 10.05) p = new THREE.Vector3(17.0, 3.6, 3.4); else if (t < 11.25) p = new THREE.Vector3().lerpVectors(new THREE.Vector3(17.0, 3.6, 3.4), new THREE.Vector3(14.0, 11.5, 4.6), ease(prog(t, 10.05, 10.9))); else p = new THREE.Vector3().lerpVectors(new THREE.Vector3(14.0, 11.5, 4.6), new THREE.Vector3(6.0, 15.5, 4.0), ease(prog(t, 11.25, 11.55)));
    return [p, w, t < 9.75 ? 0 : t < 11.4 ? prog(t, 9.75, 9.95) * 0.85 : 0.85 * (1 - prog(t, 11.4, 11.5))]; }
  if (s === -1 && t > 31.4 && t < 34.4) { const w = prog(t, 31.4, 32.0) * (1 - prog(t, 33.7, 34.4)); let p;
    if (t < 32.75) p = new THREE.Vector3(118, 15.5, 1.5); else p = new THREE.Vector3().lerpVectors(new THREE.Vector3(118, 15.5, 1.5), new THREE.Vector3(126.6, CAT + 1.3, -0.3), ease(prog(t, 32.75, 33.15)));
    return [p, w, prog(t, 33.05, 33.25) * 0.95]; }
  if (s === 1 && t > 34.6) { const w = prog(t, 34.6, 35.4); const a = new THREE.Vector3(TRX - 1.5, 6.5, TUNZ - 4), b = new THREE.Vector3(TRX - 0.4, 2.15, TUNZ - 1.45); const p = new THREE.Vector3().lerpVectors(a, b, ease(prog(t, 35.4, 36.0)));
    if (t > 36.4) p.add(new THREE.Vector3((rnd(Math.floor(t * 30)) - 0.5) * 0.06, (rnd(Math.floor(t * 30) + 1) - 0.5) * 0.06, 0));
    return [p, w, prog(t, 35.95, 36.3) * 1.0 + 0.15 * win(t, 36.3, 36.6, 0.1)]; }
  return null; }
function poseRobot(t) { const R = ROB; const b = body(t); const fs = [footAt(0, t), footAt(1, t)];
  const gy = (gYz(fs[0].x, fs[0].z) + gYz(fs[1].x, fs[1].z)) / 2; const bob = 0.35 * Math.max(fs[0].sw, fs[1].sw);
  R.root.position.set(b.x, gy, b.z); R.root.rotation.set(0, b.ry, 0); R.pelvis.position.y = PELH - b.cr + bob; R.pelvis.rotation.x = 0.05 * (fs[1].sw - fs[0].sw); R.torso.rotation.z = -b.pt - 0.04; R.torso.rotation.y = 0.12 * (fs[0].sw - fs[1].sw);
  // head tracks the hero
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); R.root.updateMatrixWorld(true); const hp = R.head.parent.worldToLocal(V3.clone()).sub(R.head.position);
  R.head.rotation.y = clamp(Math.atan2(-hp.z, hp.x), -1.0, 1.0) * 0.8; R.head.rotation.z = clamp(Math.atan2(hp.y, Math.hypot(hp.x, hp.z)), -0.7, 0.4) * 0.8;
  R.root.updateMatrixWorld(true);
  const fwd = new THREE.Vector3(Math.cos(b.ry), 0, -Math.sin(b.ry));
  R.legs.forEach((L, i) => { const f = fs[i]; const hip = R.pelvis.localToWorld(new THREE.Vector3(0, -0.2, L.s * 1.75)); const ff = new THREE.Vector3(Math.cos(f.ry), 0, -Math.sin(f.ry));
    const an = new THREE.Vector3(f.x, gYz(f.x, f.z) + 0.75 + f.lift, f.z).addScaledVector(ff, -0.1); const kn = new THREE.Vector3(); const ae = ik2(hip, an, L1, L2, new THREE.Vector3().copy(ff).multiplyScalar(1).add(new THREE.Vector3(0, 0.2, 0)), kn);
    place(L.th, hip, kn); place(L.sh, kn, ae); L.kn.position.copy(kn); L.an.position.copy(ae); placeP(L.thP, hip, kn, 0.45, ff); placeP(L.shP, kn, ae, 0.42, ff);
    L.foot.position.set(ae.x, ae.y - 0.75, ae.z); L.foot.rotation.set(0, f.ry, (f.pitch || 0)); });
  R.arms.forEach(A => { const sh = R.torso.localToWorld(R.shoulderL(A.s)); const swing = 0.9 * ((fs[A.s > 0 ? 0 : 1].x - b.x) * Math.cos(b.ry) - (fs[A.s > 0 ? 0 : 1].z - b.z) * Math.sin(b.ry)) / 2;
    const def = R.torso.localToWorld(new THREE.Vector3(0.9 + swing, 3.4 + 1.25 - 0.4 - 7.4, A.s * 3.4)); let tgt = def, curl = 0.35; const o = armTarget(A.s, t); if (o) { tgt = def.clone().lerp(o[0], o[1]); curl = lerp(0.35, o[2], o[1]); }
    const el = new THREE.Vector3(); const pole = new THREE.Vector3().copy(fwd).multiplyScalar(-1).add(new THREE.Vector3(0, -0.3, 0)).addScaledVector(new THREE.Vector3(Math.sin(b.ry), 0, Math.cos(b.ry)), A.s * 0.6); const wr = ik2(sh, tgt, A1, A2, pole, el);
    place(A.up, sh, el); place(A.fo, el, wr); A.el.position.copy(el); placeP(A.foP, el, wr, 0.35, new THREE.Vector3(0, 1, 0));
    const xh = V5.copy(wr).sub(el).normalize().clone(); const sd = new THREE.Vector3(Math.sin(b.ry), 0, Math.cos(b.ry)).multiplyScalar(A.s); const zh = sd.addScaledVector(xh, -sd.dot(xh)).normalize(); const yh = new THREE.Vector3().crossVectors(zh, xh);
    _hm.makeBasis(xh, yh, zh); A.hand.g.quaternion.setFromRotationMatrix(_hm); A.hand.g.position.copy(wr);
    A.hand.fingers.forEach(([f1, f2], k) => { f1.rotation.z = -curl * (k === 3 ? 0.8 : 1.25); f2.rotation.z = -curl * 1.4; }); });
  R.root.updateMatrixWorld(true); for (const A of R.arms) A.hand.g.updateMatrixWorld(true);
}
const robHand = s => ROB.arms[s > 0 ? 1 : 0].hand.g;

// ---------- lights ----------
scene.background = skyTex; scene.fog = new THREE.FogExp2(0x6a5070, 0.011);
const hemi = new THREE.HemisphereLight(0xa8b8e8, 0x3a3040, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb878, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 120 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
const rim = new THREE.PointLight(0xffd0a0, 0, 16, 1.4); scene.add(rim);
const portalL = new THREE.PointLight(0xffc890, 0, 30, 1.2); portalL.position.set(TRX + 4, LOW + 7, TUNZ - 4); scene.add(portalL);
const eyeL = new THREE.SpotLight(0x60e8ff, 0, 70, 0.32, 0.6, 1); scene.add(eyeL, eyeL.target);
renderer.toneMappingExposure = 1.15;
GATE.lamp.material.emissive.setHex(0xffa020); GATE.lamp.material.color.setHex(0xffa020);

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.65)'; hero.glowK = 0.4; hero.acc = 'hero'; setBulk(hero, 0.1);
const CREW = [
  { acc: 'cap', tag: 'HID', bulk: 0.14 },          // A — hides in a car
  { acc: 'hair', tag: 'EASY ROAD', bulk: 0.04 },   // C — runs the open road, the foot comes down
].map(o => { const c = makeChar(false); c.acc = o.acc; c.tagTxt = o.tag; c.glowCol = 'rgba(255,255,255,0.2)'; setBulk(c, o.bulk); return c; });
const [A, C] = CREW; const ALL = [hero, ...CREW];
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

// ---------- timeline ----------
const V = 5.8, X0 = -1.8 + 1.1 * 3.2;
const walkX = t => -1.8 + 1.1 * Math.min(t, 3.2) + (t > 3.2 ? 0.25 * easeOut(prog(t, 3.2, 3.6)) - 0.25 : 0);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const arcY = (t, a, b, y0, y1, h) => { const u = prog(t, a, b); return lerp(y0, y1, u) + h * 4 * u * (1 - u); };
const ROOF = 1.61, LT = [12.15, 12.85, 13.55, 14.25, 14.95], RXS = JAM.map(x => x - 0.2), TLEAP = 11.65, TBOARD = 15.6;
const railY = x => lerp(0.95, LOW + 0.95, clamp((x - (ST0 - 0.2)) / (ST1 + 0.6 - ST0)));
const TS = [16.25, 16.5, 17.35, 17.7, 18.9];          // ollie, grind start, grind end, land, step off
const RAILZ = 2.3, RAILANG = Math.atan2(LOW, ST1 + 0.6 - ST0);
const runG = t => 91 + V * (t - 18.9);                 // after the board
const TSL = [20.2, 20.75], GT = [18.8, 20.7];
const runH = t => runG(TSL[1]) + V * (t - TSL[1]);
const TL = [21.65, 23.3, 23.6], LADX = BB0 - 0.6;
const runC = t => 108 + 5.6 * (t - TL[2]); const XE = 127.9;
const trS = t => t < 36.2 ? 14 * (t - 33.6) : t < 37.5 ? 36.4 + 1.3 * (14 * prog(t, 36.2, 37.5) - 3.5 * Math.pow(prog(t, 36.2, 37.5), 2)) : 50.05 + 7 * (t - 37.5);
const ROOFT = LOW + 0.2 + 3.2;
const gateBottom = t => LOW + 4 * (1 - Math.pow(prog(t, GT[0], GT[1]), 1.6));
const xCoff = STOMP[0] - 0.3 - runX(13.95, 0, 0.93);
let fx = [];
const tagFx = (c, t, a, b, x, y, z) => { if (t > a && t < b) fx.push(['tag', c.tagTxt, x, y, z, win(t, a, b, 0.15)]); };
function survivors(t) { return 3 - (t > 10.05) - (t > 14.62); }
let REL = null, RELP = null;
function carRel() { if (REL) return; poseRobot(10.0); CARA.g.updateMatrixWorld(true); REL = new THREE.Matrix4().copy(robHand(1).matrixWorld).invert().multiply(CARA.g.matrixWorld);
  poseRobot(11.5); const m = new THREE.Matrix4().multiplyMatrices(robHand(1).matrixWorld, REL); RELP = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }; m.decompose(RELP.p, RELP.q, RELP.s); }

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t);
  // cars: crushes, bounces, A's car carried away
  for (const c of CARS) { if (c === CARA && t > 9.99) continue; const k = prog(t, c.crushT - 0.04, c.crushT + 0.06); c.g.scale.set(1 + 0.08 * k, 1 - 0.55 * k, 1 + 0.06 * k); c.g.position.y = c.y0; c.haz.forEach(h => h.material.emissiveIntensity = 0); }
  JAM.forEach((x, k) => { const c = CARS.find(c => c.g.position.x === x && c.g.position.z === 0); if (c) c.g.position.y = -0.1 * pulse(t, LT[k], 0.1) * (t > LT[k] ? 1 : 0); });
  if (t > 7.9 && t < 10.0) CARA.haz.forEach(h => h.material.emissiveIntensity = Math.sin(t * 12) > 0 ? 3 : 0);
  if (t <= 10.0) { CARA.g.position.set(17, 0.0 + 0.02 * Math.sin(t * 40) * win(t, 7.9, 8.6, 0.05), 3.4); CARA.g.quaternion.identity(); CARA.g.visible = true; CARA.g.rotation.set(0, 0, 0); }
  else { carRel(); if (t < 11.5) { poseRobot(t); const m = new THREE.Matrix4().multiplyMatrices(robHand(1).matrixWorld, REL); m.decompose(CARA.g.position, CARA.g.quaternion, CARA.g.scale); }
    else { const d = t - 11.5; CARA.g.position.copy(RELP.p).add(new THREE.Vector3(-14 * d, 7 * d - 6 * d * d, 3 * d)); CARA.g.quaternion.copy(RELP.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(d * 3, d * 1.5, d * 4))); CARA.g.scale.set(1, 1, 1); CARA.g.visible = d < 2.5; }
    CARA.haz.forEach(h => h.material.emissiveIntensity = Math.sin(t * 12) > 0 ? 3 : 0); }
  if (t > 7.9 && t < 10.9) { CARA.g.updateMatrixWorld(true); const p = new THREE.Vector3(0, 2.6, 0).applyMatrix4(CARA.g.matrixWorld); fx.push(['tag', A.tagTxt, p.x, p.y, p.z, win(t, 7.9, 10.9, 0.15)]); }
  // robot
  poseRobot(t); ROB.root.visible = true; for (const L of ROB.legs) for (const k of ['th', 'sh', 'thP', 'shP', 'kn', 'an', 'foot']) L[k].visible = true;
  const eyesOn = prog(t, 0.8, 1.1) * (0.85 + 0.15 * Math.sin(t * 9)); robEye.emissiveIntensity = 0.2 + 4.5 * eyesOn * (t > 36.3 ? 1.4 : 1); robGlow.emissiveIntensity = 0.3 + 3.2 * eyesOn;
  // skateboard
  { let p, rz = 0, yaw = 0; if (t < TBOARD) p = [68, 0.08, 0.6]; else if (t < TS[4]) { hero.root.updateMatrixWorld(true); p = [hero.root.position.x, hero.root.position.y - 0.02, hero.root.position.z]; if (t > TS[1] && t < TS[2]) rz = RAILANG; }
    else { const d = t - TS[4]; p = [runG(TS[4]) + 3.5 * (1 - Math.exp(-d * 1.2)), LOW + 0.08, 1.6 + 0.4 * (1 - Math.exp(-d))]; yaw = 0.3 * (1 - Math.exp(-d)); }
    SKATE.position.set(...p); SKATE.rotation.set(0, yaw, rz); }
  // gate
  { const bt = gateBottom(t), h = Math.max(0.02, LOW + 4.0 - bt); GATE.panel.scale.y = h / 3.9; GATE.panel.position.set(GATEX, bt + h / 2, 0); GATE.lamp.material.emissiveIntensity = t > GT[0] && t < GT[1] + 0.6 && Math.sin(t * 14) > 0 ? 4 : 0.2; }
  // catwalk end gets smashed
  CATEND.rotation.z = -0.55 * easeOut(prog(t, 33.18, 33.45)) - 0.03 * Math.sin(t * 30) * win(t, 33.18, 33.8, 0.05);
  // train
  TRAIN.visible = t > 27.5; TRAIN.position.set(TRX, LOW + 0.2, 12.1 + trS(t)); HEADL.intensity = t > 28 && t < 35.3 ? 22 : 0; HEADL.position.set(TRX, LOW + 1.4, TRAIN.position.z + 6.6); HEADL.target.position.set(TRX, LOW, TRAIN.position.z + 40);
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z; const B = body(t);
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5.0, 1.35, 3.6], look: [x - 3, 2.2, 0.2], fov: 52 }; }
  else if (t < 3.3) cam = { cp: [PUD[0] + 1.6, 0.35, PUD[1] + 0.7], look: [PUD[0] - 1.8, 0.4, PUD[1] - 0.5], fov: 50 };
  else if (t < D1) cam = { cp: [hx + 4.2, 1.0, 3.6], look: [hx - 10, 6.5 - 1.5 * prog(t, 3.3, 4.8), -0.6], fov: 62 };
  else if (t < 7.5) cam = { cp: [hx + 5.4, 1.7, 3.2], look: [hx - 4.5, 3.8, -0.2], fov: 58 };
  else if (t < 9.3) cam = { cp: [22.5, 1.9, 9.4], look: [15.5, 1.6, 2.4], fov: 54 };
  else if (t < 11.4) cam = { cp: [25.5, 0.8, 6.2], look: [14.0, 6.6, 2.2], fov: 66 };
  else if (t < 13.85) cam = { cp: [hx + 1.2, 2.7, 8.6], look: [hx + 0.6, 1.8, -0.5], fov: 58 };
  else if (t < 14.95) cam = { cp: [STOMP[0] + 3.2, 1.5, STOMP[1] - 6.6], look: [STOMP[0] - 0.3, 3.4, STOMP[1]], fov: 66 };
  else if (t < 15.6) cam = { cp: [hx + 1.0, 2.4, 8.2], look: [hx + 1.2, 1.2, -0.5], fov: 58 };
  else if (t < 17.75) { cam = { cp: [hx - 0.8, hy + 1.0, 8.4], look: [hx + 0.8, hy - 0.4, 0], fov: 58 }; }
  else if (t < 20.0) cam = { cp: [hx + 5.2, LOW + 1.4, 3.0], look: [hx - 4.5, LOW + 4.0, -0.2], fov: 60 };
  else if (t < 21.05) cam = { cp: [GATEX + 4.2, LOW + 0.55, 2.2], look: [GATEX - 2.5, LOW + 1.1, -0.2], fov: 58 };
  else if (t < 23.6) cam = { cp: [LADX - 3.0, LOW + 1.2 + 0.8 * Math.max(0, hy - LOW), 7.5], look: [LADX + 1.5, hy + 0.4, -0.5], fov: 58 };
  else if (t < 27.3) cam = { cp: [hx + 2.6, CAT + 1.1, 6.0], look: [hx - 1.6, CAT + 1.6, -0.5], fov: 60 };
  else if (t < 29.2) cam = { cp: [XE + 3.4, CAT + 0.9, 3.2], look: [XE + 0.6, CAT - 0.3, -1.0], fov: 66 };
  else if (t < 31.4) cam = { cp: [XE + 4.6, CAT + 0.2, -2.2], look: [XE - 6, CAT + 4.5, 2.8], fov: 68 };
  else if (t < 32.78) cam = { cp: [XE - 2.4, CAT + 1.6, 3.2], look: [TRX, LOW + 1.0, -14], fov: 60 };
  else if (t < 34.0) cam = { cp: [TRX + 5.5, 1.6, 4.5], look: [TRX - 2.8, 1.8, -1.0], fov: 64 };
  else if (t < 35.4) cam = { cp: [TRX + 3.6, 3.2, hz + 6.5], look: [TRX - 3, 4.5, hz - 6], fov: 64 };
  else if (t < 37.4) cam = { cp: [TRX + 9.5, LOW + 5.5, TUNZ - 10.5], look: [TRX - 0.8, LOW + 4.2, TUNZ - 1.0], fov: 56 };
  else cam = { cp: [TRX - 0.25, ROOFT + 1.7, hz + 3.8], look: [TRX + 0.3, ROOFT + 1.0, hz - 12], fov: 56 };
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] - 14, cam.look[1] + 16, cam.look[2] + 10);
  // eye light at the hero
  ROB.visor.getWorldPosition(V4); eyeL.position.copy(V4); eyeL.target.position.set(hx, hy, hz); eyeL.intensity = 70 * prog(t, 0.8, 1.1) * (t > 36.6 ? 0 : 1); if (t > 36.1 && t < 37.4) hero.root.visible = false;
  rim.position.set(hx + 1.5, hy + 1.5, hz + 2); rim.intensity = t > 37.4 ? 6 : 0; portalL.intensity = t > 34 && t < 37.4 ? 60 : 0;
  scene.fog.density = t > 37.4 ? 0.01 : 0.011; scene.fog.color.setHex(t > 37.4 ? 0x141018 : 0x6a5070);
  return cam;
}

function heroAt(t) { const z0 = 1.2;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.35, 3.75)); const f = [Math.cos(Math.PI * turn), 0, Math.sin(Math.PI * turn) * 0.3]; runAt(hero, x, z0, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.45)) : breathe(LOOKBACK, t), f); return; }
  if (t < TLEAP) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); const z = lerp(z0, 0, ease(prog(t, 9.5, 11.2))); runAt(hero, x, z, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < LT[0]) { const u = prog(t, TLEAP, LT[0]); runAt(hero, lerp(runX(TLEAP), RXS[0] - 0.6, u), 0, mixPose(runPose(1), JUMP, win(t, TLEAP, LT[0], 0.1)), [1, 0, 0], arcY(t, TLEAP, LT[0], 0, ROOF, 0.9)); return; }
  for (let k = 0; k < 5; k++) { const a = LT[k], b = a + 0.25, c = k < 4 ? LT[k + 1] : TBOARD;
    if (t >= a && t < b) { const x = lerp(RXS[k] - 0.6, RXS[k] + 0.6, prog(t, a, b)); runAt(hero, x, 0, mixPose(CROUCHJ, runPose(x * Math.PI / 1.15), prog(t, a, a + 0.12)), [1, 0, 0], ROOF); return; }
    if (t >= b && t < c) { if (k < 4) { runAt(hero, lerp(RXS[k] + 0.6, RXS[k + 1] - 0.6, prog(t, b, c)), 0, mixPose(JUMP, CROUCHJ, prog(t, c - 0.1, c)), [1, 0, 0], arcY(t, b, c, ROOF, ROOF, 0.75)); return; }
      const u = prog(t, b, c); runAt(hero, lerp(RXS[4] + 0.6, 68, u), lerp(0, 0.6, u), mixPose(JUMP, SKATE_P(t), prog(t, c - 0.15, c)), [lerp(1, 0.25, prog(t, c - 0.2, c)), 0, lerp(0, 1, prog(t, c - 0.2, c))], arcY(t, b, c, ROOF, 0.1, 0.6)); return; } }
  const sf = [0.25, 0, 1];
  if (t < TS[0]) { const u = prog(t, TBOARD, TS[0]); runAt(hero, lerp(68, 73.4, u), lerp(0.6, RAILZ, ease(u)), mixPose(CROUCHJ, SKATE_P(t), prog(t, TBOARD, TBOARD + 0.15)), sf, 0.1); return; }
  if (t < TS[1]) { const x = lerp(73.4, 74.4, prog(t, TS[0], TS[1])); runAt(hero, x, RAILZ, mixPose(SKATE_P(t), CROUCHJ, win(t, TS[0], TS[1], 0.08)), sf, arcY(t, TS[0], TS[1], 0.1, railY(74.4) + 0.09, 0.55)); return; }
  if (t < TS[2]) { const x = lerp(74.4, 80.0, prog(t, TS[1], TS[2])); runAt(hero, x, RAILZ, SKATE_P(t * 1.5), sf, railY(x) + 0.09); return; }
  if (t < TS[3]) { const u = prog(t, TS[2], TS[3]); runAt(hero, lerp(80, 82, u), lerp(RAILZ, 1.6, u), mixPose(SKATE_P(t), CROUCHJ, win(t, TS[2], TS[3], 0.1)), sf, arcY(t, TS[2], TS[3], railY(80) + 0.09, LOW + 0.1, 0.35)); return; }
  if (t < TS[4]) { const u = prog(t, TS[3], TS[4]); runAt(hero, lerp(82, 91, easeOut(u) * 0.7 + u * 0.3), 1.6, mixPose(CROUCHJ, SKATE_P(t), prog(t, TS[3], TS[3] + 0.15)), sf, LOW + 0.1); return; }
  if (t < TSL[1]) { const x = runG(t); const z = lerp(1.6, 0.2, ease(prog(t, TS[4], TSL[0]))); let p = runPose(x * Math.PI / 1.15); if (t < TS[4] + 0.2) p = mixPose(SKATE_P(t), p, prog(t, TS[4], TS[4] + 0.2));
    if (t > TSL[0]) { const w = win(t, TSL[0], TSL[1], 0.1); p = mixPose(p, SLIDE, w); runAt(hero, x, z, p, [1, 0, 0], LOW); hero.root.position.y -= 0.28 * w; return; } runAt(hero, x, z, p, [1, 0, 0], LOW); return; }
  if (t < TL[0]) { const x = runH(t); runAt(hero, x, lerp(0.2, 0.05, prog(t, TSL[1], TL[0])), runPose(x * Math.PI / 1.15), [1, 0, 0], LOW); return; }
  if (t < TL[1]) { const u = prog(t, TL[0], TL[1]); const y = lerp(LOW + 0.62, CAT - 0.15, u) + 0.06 * Math.sin(u * 20); pelAt(hero, [LADX - 0.42, y, 0.05], LADDER(u * 20)); return; }
  if (t < TL[2]) { const u = prog(t, TL[1], TL[2]); runAt(hero, lerp(LADX - 0.3, 108, u), lerp(0.05, -0.45, u), mixPose(CROUCHJ, runPose(1), u), [1, 0, 0], CAT + 0.15 * Math.sin(Math.PI * u)); return; }
  if (t < 27.3) { const x = Math.min(runC(t), XE - 0.4) + (t > 26.9 ? 0.4 * easeOut(prog(t, 26.9, 27.3)) : 0); let p = runPose(x * Math.PI / 1.15); if (t > 26.9) p = mixPose(p, SKID, prog(t, 26.9, 27.05)); runAt(hero, x, -0.45, p, [1, 0, 0], CAT); return; }
  if (t < 30.0) { runAt(hero, XE, -0.45, mixPose(SKID, EDGE_LOOK(t), prog(t, 27.3, 27.7)), [1, 0, -0.15], CAT); return; }
  if (t < 31.45) { const turn = ease(prog(t, 30.0, 30.35)); runAt(hero, XE - 0.15 * prog(t, 30, 30.5), -0.45, BACKED(t), [Math.cos(Math.PI * turn * 0.85), 0, 0.5 * Math.sin(Math.PI * turn)], CAT); return; }
  if (t < 32.45) { const u = ease(prog(t, 31.45, 31.8)); runAt(hero, XE - 0.15, -0.45, mixPose(BACKED(t), SPOT, u), [lerp(-0.85, 0.3, u), 0, lerp(0.5, -1, u)], CAT); return; }
  if (t < 33.0) { const u = ease(prog(t, 32.45, 32.7)); runAt(hero, XE - 0.15, -0.45, mixPose(SPOT, CROUCHJ, prog(t, 32.45, 32.75)), [lerp(0.3, 1, u), 0, lerp(-1, 0, u)], CAT); return; }
  const zr = -0.5 + trS(t);
  if (t < 33.6) { const u = prog(t, 33.0, 33.6); runAt(hero, lerp(XE - 0.15, TRX + 0.1, u), lerp(-0.45, -0.5, u), u < 0.8 ? mixPose(JUMP, FLY(0.5), u) : mixPose(FLY(0.5), CROUCHJ, prog(u, 0.8, 1)), [1, 0, 0], arcY(t, 33.0, 33.6, CAT, ROOFT, 1.1)); return; }
  if (t < 35.6) { const u = prog(t, 33.6, 34.0); runAt(hero, TRX + 0.1, zr, mixPose(CROUCHJ, SURF(t), u), [lerp(1, -0.55, ease(prog(t, 33.7, 34.3))), 0, lerp(0.2, -0.8, ease(prog(t, 33.7, 34.3)))], ROOFT); return; }
  if (t < 37.4) { const w = win(t, 35.6, 36.6, 0.15); runAt(hero, TRX + 0.1, zr, mixPose(SURF(t), { ...CROUCHJ, head: 0.3 }, w), [-0.55, 0, -0.8], ROOFT); return; }
  runAt(hero, TRX + 0.15, zr, mixPose(SURF(t), FIST(t), prog(t, 37.7, 38.2)), [0.15, 0, -1], ROOFT);
}

function crewAt(t) {
  const OFF = { A: [-1.1, 2.3], C: [-0.7, -0.2] };
  for (const [c, key] of [[A, 'A'], [C, 'C']]) { const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, key === 'A' ? PHONE(x * Math.PI / 0.62 + 1) : walkPose(x * Math.PI / 0.62 + 2)); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.3 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.3, 4.5)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, 2.6, prog(t, 5, 6.5));
      if (t < 7.45) { const x = runX(t, ox, 0.97); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      if (t < 7.9) { const u = prog(t, 7.45, 7.9); const x0 = runX(7.45, ox, 0.97); runAt(c, lerp(x0, 16.6, u), lerp(oz2, 2.45, u), mixPose(runPose(x0 * 3), HIDE(t), u), [0.4, 0, 1]); c.grey = prog(t, 7.55, 7.85); c.tag = c.tagTxt; continue; }
      continue; }
    if (key === 'C') { const oz2 = lerp(oz, STOMP[1], ease(prog(t, 5, 8)));
      if (t < 13.95) { const x = runX(t, ox + (xCoff - ox) * prog(t, 5, 7), 0.93); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2, 1, prog(t, 10, 13)), f0); continue; }
      if (t < 14.62) { const x = runX(13.95, xCoff, 0.93) + 0.25 * easeOut(prog(t, 13.95, 14.2)); runAt(c, x, oz2, t < 14.15 ? mixPose(runPose(2), LOOKUP(t), prog(t, 13.95, 14.15)) : LOOKUP(t), [lerp(1, -0.3, ease(prog(t, 13.95, 14.25))), 0, 0.5]); c.grey = prog(t, 14.0, 14.3); c.tag = c.tagTxt; continue; }
      tagFx(c, t, 14.62, 16.3, STOMP[0] - 0.3, 2.6, STOMP[1]); continue; }
  }
}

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

// ---------- 2D fx ----------
function drawFx1(f, t) { const [kind] = f;
  if (kind === 'tag') { const [, s, x, y, z, a] = f; const q = scrW(x, y, z); if (q.z > 1) return; octx.save(); octx.globalAlpha = a; text(s, q.x, q.y - 46, 34, 900, '#fff', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.strokeStyle = 'rgba(255,255,255,.85)'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y - 24); octx.lineTo(q.x, q.y); octx.stroke(); octx.restore(); }
  if (kind === 'ripple') { const q0 = scrW(PUD[0], 0.02, PUD[1]); const k = kAt(q0); octx.save(); octx.strokeStyle = 'rgba(220,230,255,.8)'; octx.lineWidth = 3; for (const L of LANDINGS) { if (L.t > 5 || t < L.t) continue; for (let j = 0; j < 3; j++) { const p = (t - L.t) * 1.6 - j * 0.18; if (p < 0 || p > 1) continue; octx.globalAlpha = 1 - p; octx.beginPath(); octx.ellipse(q0.x, q0.y, p * 0.9 * k, p * 0.3 * k, 0, 0, 7); octx.stroke(); } } octx.restore(); }
  if (kind === 'dust') { const [, x, y, z, t0, s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 1.6) return; octx.save(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; const r = (1.2 + tt * 3.2) * s; const q = scrW(x + Math.cos(a) * r, y + 0.3 + tt * 0.9 * s, z + Math.sin(a) * r); if (q.z > 1) continue; const k = kAt(q); const rr = (0.6 + tt * 1.2) * k * s; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr); gr.addColorStop(0, `rgba(150,140,140,${0.32 * (1 - tt / 1.6)})`); gr.addColorStop(1, 'rgba(150,140,140,0)'); octx.fillStyle = gr; octx.fillRect(q.x - rr, q.y - rr, 2 * rr, 2 * rr); } octx.restore(); }
  if (kind === 'sparks') { const [, x, y, z, t0, n = 30, dur = 0.5, dir = 0] = f; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const tb_ = t0 + rnd(i * 3.1) * Math.max(0, (t - t0)); const tt = (t - t0) < dur ? rnd(i) * 0.25 : 0; const age = ((t * 7 + rnd(i + 1)) % 1) * 0.35; const a = rnd(i + 2) * 6.28, v = 2 + rnd(i + 3) * 4;
      const q = scrW(x + (Math.cos(a) * 0.6 + dir) * v * age, y + (2.5 * rnd(i + 4)) * age - 6 * age * age, z + Math.sin(a) * 0.6 * v * age); if (q.z > 1) continue; const q2 = scrW(x + (Math.cos(a) * 0.6 + dir) * v * (age + 0.03), y + 2.5 * rnd(i + 4) * (age + 0.03) - 6 * (age + 0.03) ** 2, z + Math.sin(a) * 0.6 * v * (age + 0.03));
      octx.globalAlpha = 1 - age / 0.35; octx.strokeStyle = i % 3 ? '#ffd070' : '#fff6d0'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y); octx.lineTo(q2.x, q2.y); octx.stroke(); } octx.restore(); }
  if (kind === 'burst') { const [, x, y, z, t0, n = 40, col = '#ffd070', s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 0.9) return; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, e = rnd(i + 1) * 3.14, v = (3 + rnd(i + 2) * 6) * s; const px = x + Math.cos(a) * Math.sin(e) * v * tt, py = y + Math.cos(e) * v * tt * 0.8 + 2 * tt - 7 * tt * tt, pz = z + Math.sin(a) * Math.sin(e) * v * tt; const q = scrW(px, py, pz); if (q.z > 1) continue; const q2 = scrW(px - Math.cos(a) * Math.sin(e) * v * 0.03, py - 0.03 * v, pz); octx.globalAlpha = 1 - tt / 0.9; octx.strokeStyle = col; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y); octx.lineTo(q2.x, q2.y); octx.stroke(); } octx.restore(); }
  if (kind === 'debris') { const [, x, y, z, t0, n = 24, s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 1.8) return; octx.save(); for (let i = 0; i < n; i++) { const a = rnd(i + 9) * 6.28, v = (2 + rnd(i + 10) * 4) * s, vy = (2 + rnd(i + 11) * 5) * s; const yy = y + vy * tt - 9 * tt * tt; if (yy < LOW - 1) continue; const q = scrW(x + Math.cos(a) * v * tt, yy, z + Math.sin(a) * v * tt); if (q.z > 1) continue; const k = kAt(q); const r = (0.05 + 0.1 * rnd(i + 12)) * k * s; octx.save(); octx.translate(q.x, q.y); octx.rotate(tt * 8 + i); octx.globalAlpha = 1 - tt / 1.8; octx.fillStyle = ['#5a5e64', '#8a8e94', '#3a3c40', '#c0a040'][i % 4]; octx.fillRect(-r, -r * 0.6, 2 * r, 1.2 * r); octx.restore(); } octx.restore(); }
  if (kind === 'glass') { const [, x, y, z, t0] = f; const tt = t - t0; if (tt < 0 || tt > 1.1) return; octx.save(); for (let i = 0; i < 30; i++) { const a = rnd(i + 20) * 6.28, v = 1.5 + rnd(i + 21) * 4; const yy = y + (1 + 3 * rnd(i + 22)) * tt - 9 * tt * tt; if (yy < 0) continue; const q = scrW(x + Math.cos(a) * v * tt, yy, z + Math.sin(a) * v * tt); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = (1 - tt / 1.1) * (0.5 + 0.5 * Math.sin(tt * 30 + i)); octx.fillStyle = '#d8f0ff'; octx.beginPath(); octx.arc(q.x, q.y, Math.max(1.5, 0.03 * k), 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'shadow') { const [, x, z, a, s] = f; const q = scrW(x, 0.02, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalAlpha = a; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, s * k); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.7, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = gr; octx.beginPath(); octx.ellipse(q.x, q.y, s * k, s * k * 0.45, 0, 0, 7); octx.fill(); octx.restore(); }
  if (kind === 'motes') { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 36; i++) { const x = (rnd(i) * W + Math.sin(t * 0.5 + i) * 40 + t * 14) % W, y = (rnd(i + 1) * H + t * 30 * (0.5 + rnd(i + 3))) % H; octx.globalAlpha = 0.18 + 0.2 * Math.sin(t * 2 + i); octx.fillStyle = i % 4 ? '#ffd8b0' : '#b8f0ff'; octx.beginPath(); octx.arc(x, y, 1.5 + 2 * rnd(i + 2), 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'speed') { const a = f[1]; if (a <= 0) return; octx.save(); octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = rnd(i) * H, x = ((rnd(i + 1) * W - t * 2400 * (0.6 + rnd(i + 2))) % W + W) % W; octx.globalAlpha = a * (0.3 + 0.5 * rnd(i + 3)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 160 + 120 * rnd(i + 4), y); octx.stroke(); } octx.restore(); }
  if (kind === 'beam') { const [, x0, y0, z0, x1, y1, z1, a] = f; const q0 = scrW(x0, y0, z0), q1 = scrW(x1, y1, z1); if (q0.z > 1 || q1.z > 1 || a <= 0) return; const k1 = kAt(q1); const dx = q1.x - q0.x, dy = q1.y - q0.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w1 = 1.6 * k1;
    octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createLinearGradient(q0.x, q0.y, q1.x, q1.y); gr.addColorStop(0, `rgba(120,240,255,${0.35 * a})`); gr.addColorStop(1, 'rgba(120,240,255,0)'); octx.fillStyle = gr; octx.beginPath(); octx.moveTo(q0.x + nx * 6, q0.y + ny * 6); octx.lineTo(q1.x + nx * w1, q1.y + ny * w1); octx.lineTo(q1.x - nx * w1, q1.y - ny * w1); octx.lineTo(q0.x - nx * 6, q0.y - ny * 6); octx.closePath(); octx.fill(); octx.restore(); }
}
function drawFx(t) { for (const f of fx) drawFx1(f, t); }

// ---------- UI ----------
function pill(label, y, col, alpha = 1, scale = 1, fs = 52) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '4px'; const w = octx.measureText(label).width + 80;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function robMeter(t, y, a) { if (a <= 0) return; const b = body(t); hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const d = clamp(Math.hypot(V3.x - b.x, V3.z - b.z) - 3, 0, 40); const s = clamp(1 - d / 26); const col = s < 0.45 ? '#ffc83a' : '#ff2a3d'; const blink = s > 0.8 ? 0.55 + 0.45 * Math.sin(t * 22) : 1; const w = 420, x0 = W / 2 - w / 2 + 20;
  octx.save(); octx.globalAlpha = a; octx.fillStyle = 'rgba(0,0,0,.65)'; octx.strokeStyle = 'rgba(255,255,255,.5)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x0, y - 14, w, 28, 14); octx.fill(); octx.stroke();
  octx.globalAlpha = a * blink; octx.fillStyle = col; octx.shadowColor = col; octx.shadowBlur = 16; octx.beginPath(); octx.roundRect(x0 + 3, y - 11, Math.max(22, (w - 6) * s), 22, 11); octx.fill(); octx.restore();
  octx.save(); octx.globalAlpha = a; octx.translate(x0 - 44, y); octx.fillStyle = col; octx.beginPath(); octx.roundRect(-15, -13, 30, 26, 6); octx.fill(); octx.fillRect(-2, -20, 4, 8); octx.fillStyle = '#000'; octx.fillRect(-10, -5, 20, 6); octx.restore();
  text(`ROBOT ${Math.round(d)} M`, x0 + w + 22, y + 1, 24, 900, col, 3, a, 'left', 'rgba(0,0,0,.9)'); }
function cap(s, a, y, col = '#fff', size = 48) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : 'rgba(0,0,0,.95)'); }

window.renderFrame = function (t) {
  T_ = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const cam = story(t);
  fx.push(['motes']); if (t > 1.5 && t < 4.9) fx.push(['ripple']);
  // robot footfalls: dust + shake
  let shk = 0; const cpv = new THREE.Vector3(...cam.cp);
  for (const L of LANDINGS) { if (L.t > t || t - L.t > 1.6) continue; const g = gYz(L.x, L.z); const near = clamp(1 - Math.hypot(cpv.x - L.x, cpv.z - L.z) / 45); fx.push(['dust', L.x, g, L.z, L.t, L.big ? 1.4 : 1]); shk += (L.big ? 0.3 : 0.14) * near * pulse(t, L.t, 0.14); }
  for (const c of CARS) if (c.crushT < 40 && t > c.crushT) { fx.push(['glass', c.g.position.x, 1.0, c.g.position.z, c.crushT]); fx.push(['debris', c.g.position.x, 0.8, c.g.position.z, c.crushT, 16, 0.8]); }
  if (t > 13.9 && t < 14.7) { const f = footAt(0, t); fx.push(['shadow', STOMP[0] - 0.2, STOMP[1], clamp((t - 13.9) * 2.5) * 0.8, 1.2 + 1.8 * prog(t, 13.9, 14.6)]); }
  if (t > 16.5 && t < 17.35) fx.push(['sparks', hero.root.position.x, hero.root.position.y - 0.05, RAILZ, 16.5, 34, 0.85, -0.6]);
  if (t > 20.55 && t < 21.4) fx.push(['burst', GATEX, LOW + 0.1, 0, GT[1] - 0.02, 30, '#ffd070', 0.6]);
  if (t > 33.15 && t < 35) { fx.push(['burst', BB1 - 1.2, CAT + 0.4, -0.5, 33.18, 60, '#ffd070', 1.1]); fx.push(['debris', BB1 - 1.2, CAT + 0.4, -0.5, 33.18, 30, 1]); }
  if (t > 36.0 && t < 37.0) fx.push(['burst', TRX - 0.4, 2.2, TUNZ - 1.3, 36.15, 40, '#ffe0a0', 0.8]);
  if (t > 1.0 && t < 33) { ROB.visor.getWorldPosition(V4); hero.pelvis.getWorldPosition(V3); fx.push(['beam', V4.x, V4.y, V4.z, V3.x, V3.y - 0.6, V3.z, 0.5 * prog(t, 1.0, 1.4)]); }
  shk += 0.05 * pulse(t, D1, 0.3) + 0.14 * pulse(t, D2, 0.4) + 0.12 * pulse(t, 33.18, 0.2) + 0.1 * pulse(t, 36.15, 0.2) + 0.05 * pulse(t, 10.0, 0.15);
  if (t > 33.6 && t < 37.4) shk += 0.02;
  const kk = Math.floor(t * 60);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.5; composer.render(); HH = H; OFFY = 0; octx.drawImage(renderer.domElement, 0, 0, W, H);
  if ((t > D1 && t < 7.5) || (t > 17.75 && t < 20.0) || (t > 23.6 && t < 26.8)) fx.push(['speed', 0.45]); if ((t > 15.6 && t < 17.75) || (t > 34 && t < 35.4)) fx.push(['speed', 0.8]);
  if (t > 37.4) { const q = scrW(TRX, LOW + 4.2, TUNZ - 2); if (q.z < 1) { const k = kAt(q); octx.save(); octx.globalCompositeOperation = 'lighter'; const r = 5 * k; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); gr.addColorStop(0, 'rgba(120,230,255,.55)'); gr.addColorStop(0.35, 'rgba(255,150,120,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = gr; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); octx.restore(); } }
  const vis = ALL.filter(c => c.root.visible && c.alpha > 0.01); drawSticks(vis, null, t);
  drawFx(t);
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  if (t > 27.3 && t < 32.78) { const bu = prog(t, 30.5, 32.78); overlay('#000', 0.12 * prog(t, 27.3, 29)); const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.45 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
  if (!CLEAN) { const tg = octx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 620);
    const hy = TT ? 230 : 160, cy = hy + 190; const n = survivors(t); const lastDrop = [10.05, 14.62].filter(x => x <= t).pop() || -9;
    if (t < D2) pill(`SURVIVORS: ${n}`, hy, n <= 1 ? RED : null, prog(t, 0.05, 0.3), 1 + 0.18 * pulse(t, lastDrop, 0.3) + 0.12 * pulse(t, D1, 0.3), 46);
    else pill('1 ESCAPED', hy, RED, prog(t, 36.2, 36.5), lerp(1.35, 1, easeOut(prog(t, 36.2, 36.55))), 50);
    robMeter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)));
    cap('3 FRIENDS. ONE CITY.', win(t, 0.3, 2.35), cy + 40);
    cap('THEN THE STREET SHOOK.', win(t, 2.45, 4.3), cy + 40);
    cap('RUN.', win(t, 5.05, 6.9), cy + 50, RED, 96);
    cap('ONE HID IN A CAR.', win(t, 7.4, 9.3), cy + 50); cap('BAD IDEA.', win(t, 10.0, 11.4), cy + 50, RED, 60);
    cap('OVER THE TRAFFIC.', win(t, 11.7, 13.6), cy + 50); cap('ONE TOOK THE EASY ROAD.', win(t, 13.9, 15.5), cy + 50);
    cap('DOWN THE RAIL.', win(t, 15.7, 17.6), cy + 50); cap('UNDER THE GATE.', win(t, 19.4, 21.0), cy + 50); cap('UP.', win(t, 21.8, 23.3), cy + 50, '#fff', 70); cap('KEEP MOVING.', win(t, 24.0, 26.2), cy + 50);
    cap('DEAD END.', win(t, 27.4, 29.2), cy + 50, '#fff', 60); cap('NO WAY DOWN.', win(t, 29.3, 31.35), cy + 50, '#fff', 50); cap('ONE CHANCE.', win(t, 31.45, 32.75), cy + 50, RED, 58);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.4 * pulse(t, 36.15, 0.2));
  overlay('#000', Math.max(prog(t, 39.2, 40), t < 0.08 ? 1 - t / 0.08 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
