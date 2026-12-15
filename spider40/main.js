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
// ================= GIANT SPIDER CAVE — 3 explorers, a dark cave, a giant spider. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const CH0 = 40, CH1 = 54, PIT0 = 56, PIT1 = 72, SHX = 78, LOWY = -12, FIRX = 88, EDGE = 104, OUT0 = 108.5;
const PIL = [59, 62.5, 66, 69.5];
function gY(x) { if (x < CH0) return 0; if (x < CH1) return -16; if (x < PIT0) return 0; if (x < PIT1) return -8; if (x < SHX) return 0; if (x < EDGE) return LOWY; if (x < OUT0) return -34; return LOWY + Math.min(1.2, (x - OUT0) * 0.08); }
const ceilY = x => x < SHX + 4 ? 7.5 : x < EDGE + 1 ? LOWY + 6.5 : 99;
const inside = x => x < EDGE + 0.5;

// ---------- textures ----------
const rockTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#857a70'; g.fillRect(0, 0, w, h); speck(g, w, h, 90000, 0.25); cracks(g, w, h, 60, 'rgba(15,12,10,.6)');
  for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 100; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 3 ? 'rgba(20,16,14,.4)' : 'rgba(120,100,80,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, [1, 1]);
const webTex = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(235,240,255,.75)'; g.lineWidth = 1.6; const cx = w / 2, cy = h / 2; const N = 18;
  for (let i = 0; i < N; i++) { const a = i / N * 6.28 + (Math.random() - 0.5) * 0.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w * 0.75, cy + Math.sin(a) * h * 0.75); g.stroke(); }
  for (let r = 14; r < w * 0.7; r += 11 + r * 0.04) { g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * 6.28; const rr = r * (0.93 + 0.07 * Math.sin(i * 3.1)); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + 4 * Math.sin(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(235,240,255,${Math.random() * 0.4})`; g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.lineTo(Math.random() * w, Math.random() * h); g.stroke(); } });
const webMat = new THREE.MeshStandardMaterial({ map: webTex, alphaMap: null, transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: 0x8090a0, emissiveIntensity: 0.1, emissiveMap: webTex, roughness: 0.6 });
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa0e8'); gr.addColorStop(0.6, '#bfe0ff'); gr.addColorStop(1, '#fff4d8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const grassTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a8a32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${80 + Math.random() * 30},${40 + Math.random() * 20}%,${25 + Math.random() * 25}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 4 + Math.random() * 5); } }, [8, 8]);
const BLACK = new THREE.Color(0x000000);

// ---------- terrain (grid following gY) ----------
const rockM = std(0xffffff, 0.92, 0, { map: rockTex, vertexColors: true, flatShading: true });
{ const xs = [], zs = []; for (let x = -24; x <= 128; x += 0.25) xs.push(x); for (let z = -10; z <= 9; z += 0.5) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { let y = gY(x); const out = x > OUT0 - 0.1; const n = (rnd(Math.floor(x * 4) * 7.1 + j * 3.3) - 0.5) * (out ? 0.06 : 0.22);
    if (z < -4.5 && !out) y += Math.pow(z + 4.5, 2) * 0.35; if (z > 5.5 && !out) y += Math.pow(z - 5.5, 2) * 0.15; pos.push(x, y + n, z); uv.push(x / 6, z / 6);
    const c = out ? [0.42, 0.62, 0.28] : x < SHX ? [0.62, 0.58, 0.55] : [0.55, 0.52, 0.5]; const k = 0.85 + 0.3 * rnd(i * 1.7 + j); col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, rockM); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
// outside grass top
{ const gm = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), std(0xffffff, 0.95, 0, { map: grassTex })); gm.rotation.x = -Math.PI / 2; gm.rotation.z = 0.06; gm.position.set(OUT0 + 20, LOWY + 0.55 + 0.6, 0); gm.receiveShadow = true; scene.add(gm); }
// cave enclosure: back wall + ceiling + front pillars (rocks)
const rockGeo = new THREE.DodecahedronGeometry(1, 1);
{ const L = []; for (let x = -24; x < EDGE + 1; x += 1.6) { const fl = Math.min(gY(x), x > SHX ? LOWY : 0), cy = ceilY(x);
    for (let y = fl - 2; y < cy + 1; y += 1.8) L.push([x + R(x * 3 + y) * 0.8, y, -8.2 - R(x + y) * 1.5, R(x * y) * 6, R(y) * 3, 0, 1.6 + R(x + 2 * y) * 0.9]);
    for (let z = -9; z < 10; z += 1.7) L.push([x + R(x + z) * 0.8, cy + 0.6 + R(x * z) * 0.8, z, R(z) * 6, R(x) * 3, 0, 1.4 + R(x - z) * 0.8, 0.6]);
    if (x > SHX + 2 && x < SHX + 6) for (let y = LOWY + 6; y < 8; y += 1.6) for (let z = -8; z < 9; z += 1.8) L.push([SHX + 4.5 + R(y + z) * 0.6, y, z, 0, 0, 0, 1.3]);
    if (R(x * 0.37) > 0.55) L.push([x, fl + 0.6, 5.6 + R(x) * 2, 0, 0, 0, 0.8 + R(x + 1) * 0.6, 1.3]); }
  // the exit arch
  for (let a = 0; a < 3.2; a += 0.22) L.push([EDGE + 1.2, LOWY + Math.sin(a) * 6.8, Math.cos(a) * 8.5, a, 0, 0, 1.6 + R(a) * 0.6]);
  for (let y = LOWY + 6; y < 9; y += 1.6) for (let z = -9; z < 10; z += 1.7) L.push([EDGE + 1.4, y, z, 0, 0, 0, 1.5]);
  instance(rockGeo, std(0xffffff, 0.95, 0, { map: rockTex, color: 0x6a625a, flatShading: true }), L, true); }
// stalactites + stalagmites
{ const cone = new THREE.ConeGeometry(1, 1, 7); const T = [], G = [];
  for (let i = 0; i < 90; i++) { const x = -20 + R(i + 300) * 124; const z = -7 + R(i + 301) * 13; if (x > EDGE) continue; const h = 0.8 + R(i + 302) * 2.4; T.push([x, ceilY(x) - h / 2 + 0.2, z, R(i) * 6, Math.PI, 0, 0.25 + R(i + 3) * 0.3, h / (0.25 + R(i + 3) * 0.3)]); }
  for (let i = 0; i < 70; i++) { const x = -20 + R(i + 400) * 124; const z = -7.5 + R(i + 401) * 3.8; if (x > EDGE || (x > CH0 - 1 && x < CH1 + 1) || (x > PIT0 && x < PIT1)) continue; const h = 0.5 + R(i + 402) * 1.8; const s = 0.2 + R(i + 4) * 0.3; G.push([x, gY(x) + h / 2 - 0.1, z, R(i) * 6, 0, 0, s, h / s]); }
  instance(cone, std(0x8a8070, 0.8, 0, { map: rockTex, flatShading: true }), T, true); instance(cone, std(0x8a8070, 0.8, 0, { map: rockTex, flatShading: true }), G, true); }
// pillars in the pit (rock to rock)
for (const x of PIL) { const m = at(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.1, 8.1, 9), std(0xffffff, 0.9, 0, { map: rockTex, color: 0x8a8078, flatShading: true })), x, -4.05, 0); }
// glowing crystals with small lights
const CRY = [[6, -5.5, 0x40c8ff], [24, -6, 0xb060ff], [36, -5.2, 0x40c8ff], [47, -6.5, 0xb060ff], [64, -6.5, 0x40c8ff], [84, -5.5, 0xb060ff], [97, -5.2, 0x40c8ff]];
for (const [x, z, c] of CRY) { const y = (x > SHX ? LOWY : (x > CH0 && x < CH1) || (x > PIT0 && x < PIT1) ? 0 : gY(x)) + (z < -4.5 ? Math.pow(z + 4.5, 2) * 0.35 : 0);
  for (let k = 0; k < 6; k++) { const m = at(new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + 0.15 * R(x + k), 0), std(c, 0.2, 0.1, { emissive: c, emissiveIntensity: 2.5, flatShading: true })), x + (R(k + x) - 0.5) * 1.2, y + 0.2 + R(k * x) * 0.5, z + (R(k - x) - 0.5) * 0.8, false); m.scale.y = 2.2; m.rotation.set(R(k) - 0.5, R(k + 1) * 3, R(k + 2) - 0.5); }
  const l = new THREE.PointLight(c, 22, 12, 1.4); l.position.set(x, y + 1.2, z + 1); scene.add(l); }
// webs: chasm strands, pit web sheet, curtains, decorative webs
const strandM = std(0xe8eef8, 0.5, 0, { emissive: 0x8898b0, emissiveIntensity: 0.15 });
const sag = (x, x0, x1, s) => -s * Math.sin(Math.PI * clamp((x - x0) / (x1 - x0)));
for (const z of [-2.6, -1.7, -0.9, 0.8, 1.7]) { const pts = []; for (let i = 0; i <= 16; i++) { const x = CH0 + i / 16 * (CH1 - CH0); pts.push(new THREE.Vector3(x, sag(x, CH0, CH1, 0.5) + 0.05 * Math.sin(i + z), z)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.04, 5), strandM); scene.add(m); }
for (let i = 0; i < 12; i++) { const x = CH0 + 1 + i * 1.1; cylBetween([x, sag(x, CH0, CH1, 0.5), -2.6], [x + 0.6, sag(x + 0.6, CH0, CH1, 0.5), 1.7], 0.02, 0.02, strandM, 4); }
const heroStrand = new THREE.Mesh(new THREE.BufferGeometry(), std(0xf4f8ff, 0.5, 0, { emissive: 0xa0b0c8, emissiveIntensity: 0.2 })); scene.add(heroStrand);
function setStrand(hx, load) { const pts = []; for (let i = 0; i <= 24; i++) { const x = CH0 - 0.5 + i / 24 * (CH1 - CH0 + 1); const d = Math.abs(x - hx); pts.push(new THREE.Vector3(x, sag(x, CH0 - 0.5, CH1 + 0.5, 0.35) - load * Math.exp(-d * d / 18) * Math.sin(Math.PI * clamp((x - CH0 + 0.5) / (CH1 - CH0 + 1))), 0)); } heroStrand.geometry.dispose(); heroStrand.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 6); }
const strandY = (x, hx, load) => { const d = Math.abs(x - hx); return sag(x, CH0 - 0.5, CH1 + 0.5, 0.35) - load * Math.exp(-d * d / 18) * Math.sin(Math.PI * clamp((x - CH0 + 0.5) / (CH1 - CH0 + 1))); };
function webPlane(x, y, z, s, rx, ry, rz = 0, op = 0.85) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), webMat.clone()); m.material.opacity = op; m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.renderOrder = 2; scene.add(m); return m; }
for (let i = 0; i < 4; i++) webPlane(PIT0 + 2 + i * 4.2, -0.05, -3.2, 5, -Math.PI / 2, 0, i);       // pit web sheet behind pillars
for (let i = 0; i < 4; i++) webPlane(CH0 + 2 + i * 3.4, -0.25, -0.4, 4.4, -Math.PI / 2, 0, i, 0.45);
for (const [x, y, z, s, ry] of [[-6, 3, -6.8, 5, 0], [9, 4, -7.0, 6, 0.3], [27, 3.5, -6.9, 5, -0.2], [52, 4, -6.5, 4, 0], [86, LOWY + 3, -6.0, 5, 0.2], [-2, 6.5, 0, 6, 0]]) webPlane(x, y, z, s, y > 6 ? -Math.PI / 2 : 0, ry);
const ACUR = webPlane(19.6, 1.4, -2.3, 3.4, 0, Math.PI / 2 - 0.4);     // the web A runs into
const CURT = [[FIRX, LOWY + 1.8, -2.5, 3.6], [FIRX + 0.4, LOWY + 1.6, 2.6, 3.4], [FIRX - 0.3, LOWY + 4.2, 0, 4.4]].map(([x, y, z, s]) => webPlane(x, y, z, s, 0, Math.PI / 2, 0, 0.9));
// silk thread in the shaft
const THREAD = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), strandM); scene.add(THREAD);
// torch on the lower wall
const TORCH = new THREE.Group(); scene.add(TORCH); { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.7, 6), std(0x5a3a20, 0.9)); s.position.y = -0.2; TORCH.add(s); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.18, 7), std(0x2a1a10, 0.9)); hd.position.y = 0.17; TORCH.add(hd); }
bx(0.3, 0.1, 0.3, std(0x3a3a3a, 0.5, 0.8), 82.2, LOWY + 1.45, -3.2);
const torchL = new THREE.PointLight(0xff9040, 0, 12, 1.5); scene.add(torchL);
const fireL = new THREE.PointLight(0xff7a30, 0, 22, 1.3); fireL.position.set(FIRX + 0.8, LOWY + 2.5, 0.5); scene.add(fireL);
const mouthL = new THREE.PointLight(0xfff0d0, 0, 26, 1.2); mouthL.position.set(EDGE + 1.5, LOWY + 3.5, 1.5); scene.add(mouthL);
// outside: trees, rocks, bushes
{ for (let i = 0; i < 14; i++) { const x = OUT0 + 4 + R(i + 500) * 26, z = -12 + R(i + 501) * 10; const y = gY(x) + 0.5; cylBetween([x, y, z], [x, y + 3 + R(i) * 2, z], 0.25, 0.18, std(0x5a3e24, 0.9, 0, { flatShading: true }), 7);
    for (let k = 0; k < 3; k++) at(new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + R(i + k) * 0.8, 1), std([0x3a7a2a, 0x4a8a32, 0x5a9a3a][k], 0.9, 0, { flatShading: true })), x + (R(k + i) - 0.5) * 1.2, y + 3.6 + R(i * k) * 1.5 + k * 0.6, z + (R(k - i) - 0.5) * 1.2); }
  for (let i = 0; i < 26; i++) if (!(R(i + 601) * 24 < 9 && Math.abs(-6 + R(i + 602) * 12) < 4)) at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + R(i + 600) * 0.5, 0), std([0x4a8a32, 0x6aa040][i % 2], 0.9, 0, { flatShading: true })), OUT0 + 1 + R(i + 601) * 24, gY(OUT0 + 2) + 0.7, -6 + R(i + 602) * 12); }
// outside world: big meadow, ravine, mountain face around the cave mouth
{ const gm = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), std(0xffffff, 0.95, 0, { map: grassTex.clone() })); gm.material.map.needsUpdate = true; gm.material.map.repeat.set(60, 60); gm.rotation.x = -Math.PI / 2; gm.position.set(OUT0 + 150 + 18, LOWY + 0.9, 0); gm.receiveShadow = true; scene.add(gm);
  const rv = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 300), std(0x2a2622, 1)); rv.rotation.x = -Math.PI / 2; rv.position.set((EDGE + OUT0) / 2, -33, 0); scene.add(rv);
  const rm = std(0xffffff, 0.95, 0, { map: rockTex, color: 0x7a7068, flatShading: true });
  bx(3, 23, 300, rm, EDGE - 1.3, LOWY - 11.6, 0).castShadow = false; bx(3, 23, 300, rm, OUT0 + 1.4, LOWY - 11.4, 0).castShadow = false;
  bx(4, 60, 150, rm, EDGE + 2.6, LOWY + 6.4 + 30, 0); for (const s of [-1, 1]) bx(4, 30, 70, rm, EDGE + 2.6, LOWY + 15 - 22, s * (8.6 + 35));
  for (let i = 0; i < 40; i++) { const m = at(new THREE.Mesh(rockGeo, rm), EDGE + 4.2 + R(i) * 1.5, LOWY + 6 + R(i + 1) * 30, -60 + R(i + 2) * 120); m.scale.setScalar(2 + R(i + 3) * 3); } }

// ================= GIANT SPIDER =================
const spTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#2a1e18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${Math.random() < 0.3 ? '160,120,80' : '10,8,6'},${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 5); } });
const abTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a1e18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${Math.random() < 0.3 ? '160,120,80' : '10,8,6'},${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3 + Math.random() * 5); }
  g.fillStyle = 'rgba(214,150,40,.85)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * 0.5, h * (0.15 + i * 0.16), w * (0.2 - i * 0.025), h * 0.035, 0, 0, 7); g.fill(); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * (0.5 + s * 0.28), h * (0.2 + i * 0.18), 14, 0, 7); g.fill(); } });
const spM = std(0xffffff, 0.75, 0.05, { map: spTex, flatShading: true }), abM = std(0xffffff, 0.7, 0.05, { map: abTex, flatShading: true }), spEye = std(0x9aff50, 0.2, 0, { emissive: 0x9aff50, emissiveIntensity: 3 }), fangM = std(0x1a1210, 0.3, 0.3);
const SP = (() => { const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat, det = 2) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, det), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  blob(body, 1.15, 0.62, 0.95, 0.5, 0, 0, spM); const ab = new THREE.Group(); ab.position.set(-0.6, 0.25, 0); body.add(ab); blob(ab, 1.9, 1.35, 1.5, -1.6, 0.35, 0, abM); blob(ab, 0.4, 0.4, 0.4, -0.2, 0.0, 0, spM, 1);
  const eyes = []; for (const [x, y, z, r] of [[1.42, 0.32, 0.18, 0.13], [1.42, 0.32, -0.18, 0.13], [1.36, 0.45, 0.4, 0.09], [1.36, 0.45, -0.4, 0.09], [1.25, 0.55, 0.12, 0.07], [1.25, 0.55, -0.12, 0.07], [1.2, 0.42, 0.55, 0.06], [1.2, 0.42, -0.55, 0.06]]) eyes.push(blob(body, r, r, r, x, y, z, spEye, 1));
  const fangs = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(1.45, -0.15, s * 0.22); body.add(g); blob(g, 0.26, 0.32, 0.18, 0.05, -0.15, 0, spM, 1); const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 6), fangM); f.position.set(0.12, -0.55, 0); f.rotation.z = 0.35; g.add(f); fangs.push(g); }
  const palps = []; for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(1.3, -0.1, s * 0.5); body.add(g); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 6), spM); a.position.set(0.3, 0, 0); a.rotation.z = -1.2; g.add(a); palps.push(g); }
  const seg = (r0, r1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 7), spM); m.castShadow = true; scene.add(m); return m; };
  const joint = r => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), spM); m.castShadow = true; scene.add(m); return m; };
  const HX = [0.95, 0.6, 0.25, -0.1];
  const legs = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) legs.push({ s, i, hip: new THREE.Vector3(HX[i], -0.05, s * 0.55), fe: seg(0.17, 0.13), ti: seg(0.12, 0.06), kn: joint(0.16) });
  return { root, body, ab, eyes, fangs, palps, legs }; })();
const SL1 = 2.9, SL2 = 3.6, SH = 1.35;
const LEGO = [[2.7, 2.2], [1.1, 3.0], [-0.6, 3.0], [-2.3, 2.4]];
const SLEGS = SP.legs.map(L => ({ ox: LEGO[L.i][0], oz: L.s * LEGO[L.i][1], ph: ((L.i + (L.s > 0 ? 1 : 0)) % 2) * 0.5 + 0.05 * L.i }));
// spider path
const SPK = [[0, -4.5, 0], [4.5, -4.5, 0], [5.0, -4.0, 0], [8.9, 15.5, -0.4], [9.3, 17.2, -0.9], [10.3, 17.5, -0.9], [12.6, 29.6, 0.4], [14.6, 44, -0.9], [18.0, 66, -2.8], [19.6, 74.8, -1.0], [21.35, 75.4, -0.6], [21.4, 79.0, 0], [22.7, 79.0, 0], [24.3, 85.5, 0], [25.0, 83.4, 0], [28, 84.6, 0.6], [30, 83.6, -0.6], [31.2, 84.5, 0], [32.7, 96.5, 0], [33.4, 99.0, 0], [34.4, 102.6, 0], [35.6, 102.0, 0], [38.5, 92, 0], [40.5, 90, 0]];
const SBX = smoothTable(t => kf(SPK, t, 1), 18), SBZ = smoothTable(t => kf(SPK, t, 2), 18);
const sBody = t => ({ x: tb(SBX, t), z: tb(SBZ, t), ry: 0 });
const SG = makeGait(sBody, SLEGS, 2.6, 0.45);
const sGround = (x, z) => (x > CH0 - 0.5 && x < CH1 + 0.5) ? strandY(x, -99, 0) : (x > PIT0 - 0.5 && x < PIT1 + 0.5) ? 0 : x < SHX ? gY(x) : gY(Math.min(x, EDGE - 0.2));
const DROPS = [[3.85, 4.5, 6.2, 0], [21.4, 22.7, 0, LOWY]];   // drop on a thread: t0, t1, y0, y1 (ground)
function spState(t) { let lift = 0, curl = 0, pitch = 0, yOver = null;
  if (t < 3.85) { yOver = 6.2; curl = 1; } for (const [a, b, y0, y1] of DROPS) if (t >= a && t < b) { const u = prog(t, a, b); yOver = lerp(y0 + (y0 > 5 ? 0 : 1.5), y1 + SH, u * u); curl = 1 - prog(t, b - 0.25, b); }
  if (t >= 19.6 && t < 21.4) pitch = -0.35 * win(t, 19.6, 21.4, 0.3);
  if (t > 24.4 && t < 25.6) pitch = 0.45 * win(t, 24.4, 25.6, 0.25);
  if (t > 34.3 && t < 36.2) pitch = 0.7 * win(t, 34.3, 36.2, 0.35);
  return { yOver, curl, pitch }; }
function poseSpider(t) { const b = sBody(t); const st = spState(t); const g = (sGround(b.x - 1, b.z) + sGround(b.x + 1, b.z)) / 2;
  const y = st.yOver !== null ? st.yOver : g + SH + 0.08 * Math.sin(t * 14) * clamp(tb(SG.SP, t) / 2);
  SP.root.position.set(b.x, y, b.z); SP.root.rotation.set(0, 0, 0); SP.body.rotation.set(0.05 * Math.sin(t * 7), 0, st.pitch); SP.ab.rotation.z = 0.1 * Math.sin(t * 2.2) - 0.1 * st.pitch;
  SP.fangs.forEach((f, i) => f.rotation.y = (i ? -1 : 1) * (0.15 + 0.15 * Math.max(0, Math.sin(t * 9)))); SP.palps.forEach((p, i) => p.rotation.z = 0.3 * Math.sin(t * 6 + i));
  SP.root.updateMatrixWorld(true);
  SP.legs.forEach((L, k) => { const hip = SP.body.localToWorld(L.hip.clone()); const f = SG.foot(t, k); let ft;
    const gy = sGround(f.x, f.z); ft = new THREE.Vector3(f.x, gy + 0.05 + 0.9 * f.lift, f.z);
    if (st.curl > 0) { const c = new THREE.Vector3(LEGO[L.i][0] * 0.45 + 0.3, -0.7, L.s * LEGO[L.i][1] * 0.45); const wc = SP.body.localToWorld(c); ft.lerp(wc, st.curl); }
    if (st.pitch > 0.3 && L.i < 2) { const up = SP.body.localToWorld(new THREE.Vector3(2.2 - L.i * 0.6, 1.4 + 0.4 * Math.sin(t * 11 + k), L.s * (1.6 + L.i * 0.5))); ft.lerp(up, clamp((st.pitch - 0.3) / 0.3)); }
    const kn = new THREE.Vector3(); const pole = new THREE.Vector3(0, 1, 0).addScaledVector(new THREE.Vector3(0, 0, L.s), 0.6); const e = ik2(hip, ft, SL1, SL2, pole, kn);
    place(L.fe, hip, kn); place(L.ti, kn, e); L.kn.position.copy(kn); });
  return b; }

// ---------- lights ----------
scene.background = BLACK; scene.fog = new THREE.FogExp2(0x040508, 0.05);
const hemi = new THREE.HemisphereLight(0x8a9ac8, 0x30261e, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
const lamp = (shadow) => { const l = new THREE.SpotLight(0xfff2d8, 0, 28, 0.42, 0.55, 1.2); l.castShadow = shadow; if (shadow) { l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.001; } scene.add(l, l.target); return l; };
renderer.toneMappingExposure = 1.25;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'hat', tag: 'STUCK', bulk: 0.12 }, { acc: 'glasses', tag: 'NO LIGHT', bulk: 0.05 }]);
for (const c of ALL) c.lamp = lamp(c === hero);

// ---------- timeline ----------
const V = 5.8, X0 = -1.8 + 1.1 * 3.2;
const walkX = t => -1.8 + 1.1 * Math.min(t, 3.2) + (t > 3.2 ? 0.25 * easeOut(prog(t, 3.2, 3.6)) - 0.25 : 0);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TR0 = 11.8, TR1 = 14.6;                       // tightrope
const JP = [[15.0, 55.6], [15.55, PIL[0]], [16.1, PIL[1]], [16.65, PIL[2]], [17.2, PIL[3]], [17.85, 73.6]];
const TTS = [18.6, 18.85, 20.85, 21.1];               // jump to thread, slide, release, land
const runL = t => 78.9 + V * (t - 21.2);
const TTH = [23.65, 24.05, 24.35];                   // throw: start, release, torch lands (fire)
const runE = t => 93.3 + V * (t - 24.1);
const XE = EDGE - 0.55, TSK = 25.9;
const TJ = [33.0, 33.3, 34.1];                       // run, leap, land
const tauL = 26.25;
function survivors(t) { return 3 - (t > 9.6) - (t > 12.6); }
const fireK = t => t < TTH[2] ? 0 : prog(t, TTH[2], TTH[2] + 0.5) * (1 - 0.75 * prog(t, 29.5, 31.5));

function story(t) { reset(); fx = [];
  heroAt(t); crewAt(t);
  const b = poseSpider(t); SP.root.visible = true; const eyeK = t < 3.35 ? 0.15 : 1; SP.eyes.forEach(e => e.material.emissiveIntensity = (t > 36 ? 3 * (1 - prog(t, 37, 39.5)) : 3) * eyeK);
  // silk thread for spider drops + hero slide
  const thr = (x, y0, y1, z) => { THREAD.visible = true; THREAD.position.set(x, (y0 + y1) / 2, z); THREAD.scale.y = Math.abs(y0 - y1); };
  THREAD.visible = false; if (t < 4.6) thr(b.x + 0.3, 7.6, SP.root.position.y + 0.5, 0); else if (t > TTS[0] - 1.5 && t < 21.4) { hero.root.updateMatrixWorld(true); hero.arms.R.hand.getWorldPosition(V4); thr(SHX + 0.6, 7.6, t < TTS[0] ? -9 : LOWY + 0.3, 0); } else if (t > 21.4 && t < 23.2) thr(79.0, 7.6, SP.root.position.y + 0.6, 0);
  // hero strand load
  { hero.root.updateMatrixWorld(true); const hx = hero.root.position.x; setStrand(hx, t > TR0 - 0.2 && t < TR1 + 0.1 ? 0.55 : t > 12.5 && t < 14.8 ? 0.4 : 0); }
  // A's web curtain shakes
  ACUR.rotation.z = 0.05 * Math.sin(t * 25) * win(t, 8.4, 10.2, 0.1);
  // torch + fire
  { let p; if (t < 21.75) p = [82.2, LOWY + 1.7, -3.15]; else if (t < TTH[1]) { hero.arms.R.hand.getWorldPosition(V4); p = [V4.x, V4.y + 0.25, V4.z]; } else if (t < TTH[2]) { const u = prog(t, TTH[1], TTH[2]); hero.root.updateMatrixWorld(true); p = [lerp(92.6, FIRX + 0.3, u), arcY(t, TTH[1], TTH[2], LOWY + 1.9, LOWY + 1.2, 1.2), lerp(0.1, 0.2, u)]; } else p = [FIRX + 0.3, LOWY + 0.1, 0.2];
    TORCH.position.set(...p); TORCH.rotation.set(0, 0, t > TTH[1] && t < TTH[2] ? t * 14 : t > TTH[2] ? 1.5 : 0); TORCH.visible = true; torchL.position.set(p[0], p[1] + 0.4, p[2]); torchL.intensity = t > 21 && t < TTH[2] + 0.3 ? 14 : t > 21 ? 0 : 6;
    if (t > 20.0 && t < TTH[2] + 0.3) fx.push(['flame', p[0], p[1] + 0.25, p[2], 0.7, 1]);
    const fk = fireK(t); fireL.intensity = fk * (40 + 10 * Math.sin(t * 17) + 6 * Math.sin(t * 31)); CURT.forEach((c, i) => { c.material.opacity = 0.9 * (1 - prog(t, TTH[2] + 0.2 + i * 0.2, TTH[2] + 1.4 + i * 0.3)); c.material.color.setRGB(1 - 0.6 * prog(t, TTH[2], TTH[2] + 1), 1 - 0.7 * prog(t, TTH[2], TTH[2] + 1), 1 - 0.8 * prog(t, TTH[2], TTH[2] + 1)); });
    if (fk > 0) for (let i = 0; i < 9; i++) fx.push(['flame', FIRX + (rnd(i) - 0.5) * 0.8, LOWY + 0.1 + (i % 3 === 0 ? 1.5 * rnd(i + 2) : 0), -3.2 + i * 0.8, (1.6 + rnd(i + 1)) * fk, 1]); }
  mouthL.intensity = t > 22 ? 55 : 0;
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y, hz = V3.z;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 4.4, 1.3, 2.6], look: [x - 2, 1.1, -0.4], fov: 52 }; }
  else if (t < 3.6) { const x = walkX(t); cam = { cp: [x + 2.4, 0.9, 1.9], look: [x - 5.5, 3.6 + prog(t, 2.4, 3.6), -0.6], fov: 58 }; }
  else if (t < D1) cam = { cp: [hx + 3.2, 0.9, 3.0], look: [hx - 6, 2.0, -0.4], fov: 62 };
  else if (t < 7.8) cam = { cp: [hx + 5, 1.4, 2.6], look: [hx - 4.5, 1.5, -0.3], fov: 58 };
  else if (t < 10.3) cam = { cp: [23.0, 1.5, 5.2], look: [18.4, 1.1, -1.4], fov: 60 };
  else if (t < TR0 + 0.6) cam = { cp: [34.5, 1.2, 4.6], look: [30.0, 1.1, 0.2], fov: 60 };
  else if (t < TR1) cam = { cp: [hx + 0.6, 0.7, 7.4], look: [hx + 0.6, -0.9, 0], fov: 62 };
  else if (t < 17.9) cam = { cp: [hx + 1.2, 2.0, 8.2], look: [hx + 1.4, -0.7, 0], fov: 60 };
  else if (t < 21.2) cam = { cp: [SHX + 1.8, hy + 0.9, 8.0], look: [SHX + 0.4, hy - 1.0, 0], fov: 58 };
  else if (t < 23.4) cam = { cp: [hx + 0.8, LOWY + 1.7, 5.6], look: [hx - 0.4, LOWY + 1.2, -0.5], fov: 58 };
  else if (t < 24.9) cam = { cp: [96.5, LOWY + 1.3, 4.4], look: [FIRX - 0.5, LOWY + 1.2, -0.5], fov: 60 };
  else if (t < 26.6) cam = { cp: [hx - 3.4, LOWY + 1.7, 1.4], look: [hx + 6, LOWY + 0.9, 0], fov: 58 };
  else if (t < 29.5) cam = { cp: [EDGE + 2.6, LOWY + 0.9, 3.2], look: [EDGE - 0.6, LOWY + 0.2, -0.4], fov: 64 };
  else if (t < 31.2) cam = { cp: [EDGE + 0.6, LOWY + 1.9, 1.3], look: [FIRX + 2, LOWY + 1.0, -0.3], fov: 56 };
  else if (t < 32.78) cam = { cp: [EDGE + 0.3, LOWY + 1.2, 2.4], look: [95, LOWY + 1.6, -0.3], fov: 62 };
  else if (t < 34.3) cam = { cp: [EDGE + 2.4, LOWY + 1.3, 7.6], look: [EDGE + 2.4, LOWY - 0.2, 0], fov: 62 };
  else if (t < 36.4) cam = { cp: [112.5, LOWY + 1.8, 3.4], look: [EDGE - 1, LOWY + 1.6, -0.3], fov: 56 };
  else cam = { cp: [113.6, LOWY + 1.8, 3.6], look: [109.4, LOWY + 2.2, -0.6], fov: 54 };
  // light: outside sun only in shots that look outside
  const outShot = t > 24.9 && !(t > 29.5 && t < 32.78);
  scene.background = outShot ? skyTex : BLACK; scene.fog.color.setHex(outShot ? 0x1a1a20 : 0x040508); scene.fog.density = outShot ? 0.012 : 0.03;
  sun.intensity = outShot ? 3.2 : 0; sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 10, cam.look[1] + 16, cam.look[2] + 8); hemi.intensity = outShot && t > 33.8 ? 1.1 : 1.6;
  // flashlights
  for (const c of ALL) { const l = c.lamp; if (!c.root.visible || c.lampOff) { l.intensity = 0; continue; } c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(V4); const f = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.getWorldQuaternion(new THREE.Quaternion())); if (c.lampDir) f.copy(c.lampDir);
    l.position.set(V4.x, V4.y + 0.35, V4.z); l.target.position.set(V4.x + f.x * 8, V4.y - 0.6 + (c.lampUp || 0), V4.z + f.z * 8); l.intensity = (c.lampK == null ? 1 : c.lampK) * (t > 33.8 ? 0 : 90);
    if (l.intensity > 1 && !outShot) beamFx(V4.x + f.x * 0.3, V4.y + 0.35, V4.z + f.z * 0.3, V4.x + f.x * 6, V4.y - 0.4 + (c.lampUp || 0) * 0.75, V4.z + f.z * 6, 0.9 * (l.intensity / 90), '255,240,200', 1.1); }
  return cam;
}

function heroAt(t) { const z0 = 0; hero.lampDir = null; hero.lampUp = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); hero.lampUp = 0.3 * Math.sin(t * 1.3); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.55, 3.95)); const f = [Math.cos(Math.PI * turn), 0, Math.sin(Math.PI * turn) * 0.3]; runAt(hero, x, z0, t > 4.5 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.5, 4.65)) : breathe(LOOKBACK, t), f); hero.lampUp = 2.5 * prog(t, 3.6, 4.0) * (1 - prog(t, 4.3, 4.7)); return; }
  if (t < TR0) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z0, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TR1) { const x = lerp(runX(TR0), CH1 + 0.3, prog(t, TR0, TR1)); const p = runPose(x * Math.PI / 0.9); p.aL = [0.3, 1.45 + 0.15 * Math.sin(t * 5), 0.2, 0]; p.aR = [0.3, 1.45 - 0.15 * Math.sin(t * 5), 0.2, 0]; p.lean = 0.12; p.L[2] = 0.02; p.R[2] = 0.02; runAt(hero, x, 0, p, [1, 0, 0], strandY(x, x, 0.55) + 0.05); return; }
  for (let k = 0; k < JP.length - 1; k++) { const [a, xa] = JP[k], [b, xb] = JP[k + 1];
    if (t < a) { const x = lerp(CH1 + 0.3, JP[0][1], prog(t, TR1, JP[0][0])); runAt(hero, x, 0, runPose(x * Math.PI / 1.15)); return; }
    if (t < b) { const u = prog(t, a, b); const air = u < 0.82; runAt(hero, lerp(xa, xb, u), 0, air ? mixPose(JUMP, TUCK, Math.sin(Math.PI * u / 0.82) * 0.5) : mixPose(JUMP, CROUCHJ, prog(u, 0.82, 1)), [1, 0, 0], arcY(Math.min(u / 0.82, 1), 0, 1, 0, 0, 1.1) * (air ? 1 : 0)); return; } }
  if (t < TTS[0]) { const x = lerp(73.6, 77.4, prog(t, 17.85, TTS[0])); runAt(hero, x, 0, t < 18.0 ? mixPose(CROUCHJ, runPose(1), prog(t, 17.85, 18.0)) : runPose(x * Math.PI / 1.15)); return; }
  const tx = SHX + 0.6;
  if (t < TTS[1]) { const u = prog(t, TTS[0], TTS[1]); handsAt(hero, [lerp(77.8, tx, u), lerp(1.3, 1.9, u) + 0.4 * Math.sin(Math.PI * u), 0], mixPose(JUMP, HANG(0.3), u), [0.2, 1]); return; }
  if (t < TTS[2]) { const u = prog(t, TTS[1], TTS[2]); const y = lerp(1.9, LOWY + 2.05, ease(u)); handsAt(hero, [tx + 0.05 * Math.sin(t * 3), y, 0], { ...HANG(0.4), L: [0.5, -0.6, 0.25], R: [0.3, -0.4, 0.25] }, [0.05 * Math.sin(t * 3), 1]); return; }
  if (t < TTS[3]) { const u = prog(t, TTS[2], TTS[3]); runAt(hero, lerp(tx, 79.0, u), 0, mixPose(HANG(0.4), CROUCHJ, u), [1, 0, 0], lerp(LOWY + 0.25, LOWY, u)); return; }
  if (t < TTH[0]) { const x = runL(t); let p = runPose(x * Math.PI / 1.15); if (t > 21.6 && t < 22.0) p = mixPose(p, { ...p, aR: [1.4, 0.8, 0.3, 0] }, win(t, 21.6, 22.0, 0.1)); if (t > 21.9) p.aR = [1.6, 0.35, 1.5, 0]; if (t < TTS[3] + 0.15) p = mixPose(CROUCHJ, p, prog(t, TTS[3], TTS[3] + 0.15)); runAt(hero, x, 0, p, [1, 0, 0], LOWY); return; }
  if (t < TTH[1] + 0.15) { const u = prog(t, TTH[0], TTH[1]); const turn = ease(prog(t, TTH[0], TTH[0] + 0.15)); runAt(hero, runL(TTH[0]) + 0.6 * easeOut(prog(t, TTH[0], TTH[0] + 0.3)), 0, THROW(u), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)], LOWY); hero.lampDir = new THREE.Vector3(-1, 0, 0); return; }
  if (t < TSK) { const x = runE(t); const turn = 1 - ease(prog(t, TTH[1] + 0.15, TTH[1] + 0.35)); runAt(hero, x, 0, runPose(x * Math.PI / 1.15), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)], LOWY); return; }
  if (t < 27.0) { const x = Math.min(XE, runE(TSK) + 2.2 * easeOut(prog(t, TSK, 26.3))); runAt(hero, x, 0, mixPose(SKID, EDGE_LOOK(t), prog(t, 26.3, 26.8)), [1, 0, 0], LOWY); return; }
  if (t < 29.5) { runAt(hero, XE, 0, EDGE_LOOK(t), [1, 0, -0.1], LOWY); return; }
  if (t < 32.4) { const turn = ease(prog(t, 29.5, 29.9)); runAt(hero, XE - 0.3 * prog(t, 31.3, 31.8), 0, t > 31.3 ? mixPose(BACKED(t), SHOCK, win(t, 31.3, 32.4, 0.2)) : BACKED(t), [Math.cos(Math.PI * turn * 0.9), 0, 0.4 * Math.sin(Math.PI * turn)], LOWY); hero.lampDir = new THREE.Vector3(-1, 0, 0); return; }
  if (t < TJ[0]) { const turn = ease(prog(t, 32.4, 32.65)); runAt(hero, XE - 0.3 - 0.8 * ease(prog(t, 32.4, 32.9)), 0, mixPose(BACKED(t), CROUCHJ, prog(t, 32.5, 32.9)), [Math.cos(Math.PI * 0.9 * (1 - turn)), 0, 0.4 * Math.sin(Math.PI * (1 - turn))], LOWY); return; }
  if (t < TJ[1]) { const x = lerp(XE - 1.1, XE + 0.3, prog(t, TJ[0], TJ[1])); runAt(hero, x, 0, runPose(x * Math.PI / 1.0), [1, 0, 0], LOWY); return; }
  if (t < TJ[2]) { const u = prog(t, TJ[1], TJ[2]); runAt(hero, lerp(XE + 0.3, OUT0 + 0.8, u), 0, mixPose(mixPose(JUMP, FLY(0.5), clamp(u * 2)), CROUCHJ, prog(u, 0.8, 1)), [1, 0, 0], arcY(t, TJ[1], TJ[2], LOWY, gY(OUT0 + 0.8) + 0.55, 1.8)); return; }
  const gy = x => gY(x) + 0.55;
  if (t < 34.7) { const u = prog(t, TJ[2], 34.7); const x = lerp(OUT0 + 0.8, OUT0 + 2.2, easeOut(u)); const ph = 2 * Math.PI * ease(u); pelAt(hero, [x, gy(x) + 0.35 + 0.15 * Math.sin(Math.PI * u), 0], TUCK, [Math.cos(ph), Math.sin(ph), 0], [-Math.sin(ph), Math.cos(ph), 0]); return; }
  if (t < 35.4) { const u = prog(t, 34.7, 35.4); runAt(hero, OUT0 + 2.3, 0, mixPose(CROUCHJ, LOOKBACK, u), [Math.cos(Math.PI * ease(u)), 0, 0.3 * Math.sin(Math.PI * ease(u))], gy(OUT0 + 2.3)); return; }
  runAt(hero, OUT0 + 2.3, 0, t < 36.3 ? breathe(LOOKBACK, t) : mixPose(LOOKBACK, FIST(t), prog(t, 36.3, 36.8)), [-0.9, 0, 0.45], gy(OUT0 + 2.3));
}

function crewAt(t) {
  const OFF = { A: [-1.1, 0.9], B: [-0.6, -0.8] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key]; c.lampDir = null; c.lampUp = 0; c.lampK = 1; c.lampOff = false;
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); c.lampUp = 0.4 * Math.sin(t * 1.1 + ox); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.5 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.5, 4.7)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); c.lampUp = (key === 'B' ? 4.5 : 2.5) * prog(t, 3.2, 3.6) * (1 - prog(t, 4.4, 4.8)); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const oz2 = lerp(oz, -1.0, prog(t, 5, 7));
      if (t < 8.2) { const x = runX(t, ox, 0.96); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      const x0 = runX(8.2, ox, 0.96);
      if (t < 9.6) { const u = prog(t, 8.2, 8.45); runAt(c, lerp(x0, 19.2, u), lerp(oz2, -1.9, u), u < 1 ? runPose(3 + u * 3) : STUCK(t), [0.6, 0, -0.8]); c.grey = prog(t, 8.5, 8.9); c.tag = c.tagTxt; c.lampDir = new THREE.Vector3(0.3, 0, -1); continue; }
      tagFx(c, t, 9.6, 11.0, 19.2, 1.6, -1.9); continue; }
    if (key === 'B') { const oz2 = lerp(oz, 0.6, prog(t, 5, 7));
      if (t < 11.0) { const x = runX(t, ox + 0.4, 0.94); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 2.2, 1, prog(t, 9, 11)), f0); c.lampK = t > 10.5 ? (rnd(Math.floor(t * 18)) > 0.45 ? 1 : 0.1) : 1; continue; }
      const x0 = runX(11.0, ox + 0.4, 0.94);
      if (t < 12.6) { runAt(c, x0 + 0.5 * easeOut(prog(t, 11.0, 11.3)), oz2, t < 11.3 ? mixPose(runPose(2), SCARED(t), prog(t, 11.0, 11.3)) : SCARED(t), [lerp(1, -0.6, ease(prog(t, 11.4, 11.8))), 0, 0.4]); c.lampK = t < 11.6 ? (rnd(Math.floor(t * 22)) > 0.5 ? 0.8 : 0) : 0; c.grey = prog(t, 11.6, 12.0); c.tag = c.tagTxt; continue; }
      tagFx(c, t, 12.6, 14.0, x0 + 0.5, 1.6, oz2); continue; }
  }
}

// ---------- spider meter icon ----------
const spIcon = col => { octx.beginPath(); octx.ellipse(0, 0, 9, 7, 0, 0, 7); octx.fill(); octx.lineWidth = 3; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { octx.beginPath(); octx.moveTo(s * 6, -4 + i * 3); octx.lineTo(s * 14, -10 + i * 5); octx.lineTo(s * 18, -2 + i * 6); octx.stroke(); } };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  if (t < 33.8) fx.push(['motes', '#c8d0e0', '#9ad0ff', 30, -6]); else fx.push(['motes', '#fff8d0', '#ffffff', 26, 10]);
  // spider footfalls -> small dust; shakes
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.14 * pulse(t, D2, 0.4) + 0.08 * pulse(t, 4.5, 0.2) + 0.07 * pulse(t, 22.7, 0.2) + 0.08 * pulse(t, TTH[2], 0.25) + 0.06 * pulse(t, TJ[2], 0.15);
  if (t > 4.5 && t < 4.65) fx.push(['dust', -4.5, 0, 0, 4.5, 1.4]); if (t > 22.7 && t < 24) fx.push(['dust', 79, LOWY, 0, 22.7, 1.4]); if (t > 34.1 && t < 35.6) fx.push(['dust', OUT0 + 1, gY(OUT0 + 1) + 0.5, 0, TJ[2], 0.8, '200,190,150']);
  if (t > 8.4 && t < 9.8) fx.push(['debris', 19.4, 1.3, -1.9, 8.45, 18, 0.6, ['#e8eef8', '#c8d0e0']]);
  if (t > 31.2 && t < 33) fx.push(['burst', FIRX + 0.5, LOWY + 1, 0, 31.3, 50, '#ffb050', 1.1]);
  if (t > 3.9 && t < 33) { SP.eyes[0].getWorldPosition(V4); fx.push(['glow', V4.x, V4.y, V4.z, 0.55, 'rgba(150,255,90,.3)', t < 4 ? prog(t, 3.35, 3.6) : 1]); }
  if (t > 3.3 && t < 3.9) { SP.eyes[0].getWorldPosition(V4); fx.push(['glow', V4.x, V4.y, V4.z, 0.7, 'rgba(150,255,90,.45)', prog(t, 3.35, 3.6)]); }
  if (t > 24.9 && t < 36.5 && !(t > 29.5 && t < 32.78)) fx.push(['glow', EDGE + 3, LOWY + 3, 0, 6, 'rgba(255,245,220,.35)', 1]);
  render3D(cam, shk, t > 33.8 ? 0.35 : 0.55);
  if ((t > D1 && t < 7.8) || (t > 21.2 && t < 23.4) || (t > 24.9 && t < 26.3)) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  // A wrapped in silk
  if (t > 9.0 && t < 9.65) { A.root.updateMatrixWorld(true); A.pelvis.getWorldPosition(V4); const q = scrW(V4.x, V4.y + 0.2, V4.z); const k = kAt(q); octx.save(); octx.strokeStyle = 'rgba(235,240,255,.8)'; octx.lineWidth = 2; for (let i = 0; i < 16 * prog(t, 9.0, 9.5); i++) { octx.beginPath(); octx.ellipse(q.x, q.y - (i - 8) * 0.05 * k, 0.32 * k, 0.08 * k, (rnd(i) - 0.5) * 0.6, 0, 7); octx.stroke(); } octx.restore(); }
  vignette(t < 33.8 ? 0.7 : 0.4); lowPoint(t, 27.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [9.6, 12.6], '1 ESCAPED', TJ[2], D2);
    { const b = sBody(t); hero.pelvis.getWorldPosition(V3); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(Math.hypot(V3.x - b.x, V3.z - b.z) - 2.5, 0, 40), 22, 'SPIDER', spIcon); }
    cap('3 WENT INTO THE CAVE.', win(t, 0.3, 2.35), cy + 40); cap('SOMETHING WAS WATCHING.', win(t, 2.45, 4.6), cy + 40);
    cap('RUN.', win(t, 5.05, 6.9), cy + 50, RED, 96);
    cap('ONE GOT STUCK.', win(t, 8.5, 10.2), cy + 50); cap('ONE LOST HIS LIGHT.', win(t, 10.8, 12.4), cy + 50);
    cap("DON'T LOOK DOWN.", win(t, 12.5, 14.5), cy + 50, RED, 54); cap('ROCK TO ROCK.', win(t, 14.9, 17.6), cy + 50); cap('DOWN THE THREAD.', win(t, 18.7, 20.9), cy + 50);
    cap('TAKE THE FIRE.', win(t, 21.5, 23.4), cy + 50); cap('BURN THE WAY BACK.', win(t, 23.6, 25.6), cy + 50, RED, 52);
    cap('DEAD END.', win(t, 26.6, 29.3), cy + 50, '#fff', 60); cap('THE FIRE IS DYING.', win(t, 29.4, 31.2), cy + 50); cap('ONE JUMP.', win(t, 31.3, 32.75), cy + 50, RED, 64);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.5 * pulse(t, TJ[2], 0.3) + 0.4 * pulse(t, TTH[2], 0.2));
};
