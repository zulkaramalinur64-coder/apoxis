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
// ================= T-REX JUNGLE — 5 explorers, one T-rex, a ravine of vines. 40 s =================
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const D1 = 5, D2 = 33, END = 40;
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.2, q.w.distanceTo(camera.position)));
const V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3();
const win = (t, a, b, f = 0.2) => prog(t, a, a + f) * (1 - prog(t, b - f, b));
let T_ = 0;
const M = (c, r = 0.9, f = true, ex = {}) => std(c, r, 0, { flatShading: f, ...ex });

// ---------- world layout ----------
const RX0 = 44, RX1 = 84, RF = -5.5;          // ravine edges and floor
const SL0 = 112, SL1 = 127, G3 = -6, CE = 140, POOL = -29.6;   // slope, cliff top, cliff edge, pool surface
const RIV0 = 55, RIV1 = 68;                    // river across the ravine floor
function gY(x) { if (x < RX0) return 0; if (x < RX1) return RF; if (x < SL0) return 0; if (x < SL1) { const u = (x - SL0) / (SL1 - SL0); return G3 * (u * u * (3 - 2 * u)); } if (x < CE) return G3; return POOL - 1; }

// ---------- textures ----------
const TX = (w, h, f, rep) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const speck = (g, w, h, n, a = 0.2) => { for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const soilTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#3e2c1c'; g.fillRect(0, 0, w, h); speck(g, w, h, 60000, 0.22);
  for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 3 ? 'rgba(60,90,30,.45)' : 'rgba(20,14,8,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 1400; i++) { g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * 6.28); g.fillStyle = ['#6a4a24', '#8a6a2a', '#4a5a22', '#5a3a1a', '#9a7a3a', '#3a4a1a'][i % 6]; g.globalAlpha = 0.55 + Math.random() * 0.4; const s = 6 + Math.random() * 12; g.beginPath(); g.ellipse(0, 0, s, s * 0.42, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,20,10,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore(); }
  g.globalAlpha = 1; g.strokeStyle = 'rgba(40,26,14,.8)'; for (let i = 0; i < 140; i++) { g.lineWidth = 1.5 + Math.random() * 2; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.28, l = 10 + Math.random() * 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
soilTex.repeat.set(0.22, 0.22);
const pathTex = TX(512, 1024, (g, w, h) => { g.fillStyle = '#5a4128'; g.fillRect(0, 0, w, h); speck(g, w, h, 30000, 0.25); for (let i = 0; i < 40; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(30,20,12,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 300; i++) { g.save(); g.translate(Math.random() * w, Math.random() * h); g.rotate(Math.random() * 6.28); g.fillStyle = ['#7a5a2a', '#4a5a22', '#9a7a3a'][i % 3]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(0, 0, 8, 3.5, 0, 0, 7); g.fill(); g.restore(); }
  g.globalAlpha = 1; const edge = g.createLinearGradient(0, 0, w, 0); edge.addColorStop(0, 'rgba(0,0,0,1)'); edge.addColorStop(0.18, 'rgba(0,0,0,0)'); edge.addColorStop(0.82, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = edge; g.fillRect(0, 0, w, h); });
const rockTex = TX(1024, 1024, (g, w, h) => { g.fillStyle = '#5a5248'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 18 + Math.random() * 30) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,26,22' : '140,130,110'},${0.15 + Math.random() * 0.2})`; g.fillRect(0, y, w, 4 + Math.random() * 14); }
  speck(g, w, h, 50000, 0.25); g.strokeStyle = 'rgba(20,18,14,.6)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 50; y += Math.random() * 40; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 60; i++) { const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(70,110,40,.75)'); gr.addColorStop(1, 'rgba(70,110,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(50,34,20,.85)'; for (let i = 0; i < 26; i++) { g.lineWidth = 2 + Math.random() * 4; let x = Math.random() * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h * (0.3 + Math.random() * 0.7)) { x += (Math.random() - 0.5) * 20; y += 20; g.lineTo(x, y); } g.stroke(); } });
rockTex.repeat.set(0.18, 0.18);
const barkTex = TX(512, 1024, (g, w, h) => { g.fillStyle = '#4a3a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = Math.random() < 0.5 ? 'rgba(20,14,8,.6)' : 'rgba(120,100,80,.35)'; g.lineWidth = 1 + Math.random() * 4; let x = Math.random() * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { x += (Math.random() - 0.5) * 8; y += 30; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(80,120,40,.7)'); gr.addColorStop(1, 'rgba(80,120,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } speck(g, w, h, 20000, 0.2); }, [2, 1]);
function leafTex(c0, c1, kind = 'leaf') { return canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h);
  if (kind === 'frond') { g.strokeStyle = '#2a4a18'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 8); g.stroke();
    for (let i = 0; i < 26; i++) { const y = h - 20 - i * 18.5, L = (w / 2 - 8) * Math.sin(Math.PI * (0.15 + 0.85 * (i + 1) / 27)) ; for (const s of [-1, 1]) { g.save(); g.translate(w / 2, y); g.rotate(s * 1.15); const gr = g.createLinearGradient(0, 0, 0, -L); gr.addColorStop(0, c1); gr.addColorStop(1, c0); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -L / 2, 7, L / 2, 0, 0, 7); g.fill(); g.restore(); } } return; }
  const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c0); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, h - 4); g.bezierCurveTo(-20, h * 0.65, 10, h * 0.15, w / 2, 6); g.bezierCurveTo(w - 10, h * 0.15, w + 20, h * 0.65, w / 2, h - 4); g.fill();
  if (kind === 'monstera') { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y = h * (0.25 + i * 0.1); g.beginPath(); g.ellipse(w / 2 + s * w * 0.26, y, 9, 22, s * 0.6, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 + s * w * 0.5, y + 10); g.lineTo(w / 2 + s * w * 0.32, y + 18); g.lineTo(w / 2 + s * w * 0.5, y + 22); g.fill(); } g.globalCompositeOperation = 'source-over'; }
  g.strokeStyle = 'rgba(230,255,190,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h - 4); g.lineTo(w / 2, 14); g.stroke(); g.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) { const y = h * (0.15 + i * 0.065); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, y + 26); g.quadraticCurveTo(w / 2 + s * 40, y + 8, w / 2 + s * 95, y - 6); g.stroke(); } }
  g.globalCompositeOperation = 'source-atop'; speck(g, w, h, 3000, 0.12); g.globalCompositeOperation = 'source-over'; }); }
const LEAF = { banana: leafTex('#5fae3a', '#2c5a18'), monstera: leafTex('#3f8a2a', '#1a4410', 'monstera'), fern: leafTex('#6ab83e', '#2a5a1a', 'frond'), dark: leafTex('#2f6a22', '#0f2a0a'), palm: leafTex('#7ab846', '#3a6a1e', 'frond') };
const leafMat = (tx, c = 0xffffff) => std(c, 0.7, 0, { map: tx, alphaTest: 0.45, side: THREE.DoubleSide });
const waterTex = TX(256, 1024, (g, w, h) => { g.fillStyle = '#2a6a6a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(220,255,250,${0.1 + Math.random() * 0.35})`; g.lineWidth = 1 + Math.random() * 3; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 6, y + 20 + Math.random() * 50); g.stroke(); } });
const fallTex = TX(256, 1024, (g, w, h) => { g.fillStyle = 'rgba(190,230,235,.75)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.6})`; g.lineWidth = 1 + Math.random() * 4; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 3, y + 40 + Math.random() * 120); g.stroke(); } });
const shaftTex = canvasTex(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(0.5, 'rgba(255,240,190,1)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.9)'); v.addColorStop(0.7, 'rgba(0,0,0,.35)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8f0c8'); gr.addColorStop(0.35, '#9cc890'); gr.addColorStop(0.7, '#4a7a50'); gr.addColorStop(1, '#1e3a24'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const rexTex = TX(512, 512, (g, w, h) => { g.fillStyle = '#6a6a40'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.strokeStyle = `rgba(20,20,10,${0.15 + Math.random() * 0.25})`; g.lineWidth = 1; const x = Math.random() * w, y = Math.random() * h, r = 3 + Math.random() * 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(30,32,16,.55)'; const x = i * w / 14 + Math.random() * 10; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 14, 0); g.lineTo(x + 6 + Math.random() * 10, h * 0.45); g.fill(); } speck(g, w, h, 20000, 0.2); });

// ---------- helpers ----------
const at = (mesh, x, y, z, sh = true) => { mesh.position.set(x, y, z); mesh.castShadow = sh; mesh.receiveShadow = true; scene.add(mesh); return mesh; };
function cylBetween(a, b, r0, r1, mat, seg = 10) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function instance(geo, mat, list, sh = false) { const im = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[4] || 0, p[3] || 0, p[5] || 0); const s = p[6] || 1; o.scale.set(s, s * (p[7] || 1), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = sh; im.receiveShadow = true; scene.add(im); return im; }
// plant geometries (bent leaf planes merged)
function bentLeaf(w, L, droop, tilt, yaw, y0 = 0, seg = 6) { const g = new THREE.PlaneGeometry(w, L, 1, seg); g.translate(0, L / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = y / L; p.setZ(i, droop * u * u * L); p.setY(i, y * (1 - 0.25 * u * droop)); } g.rotateX(-tilt); g.rotateY(yaw); g.translate(0, y0, 0); g.computeVertexNormals(); return g; }
const fernGeo = mergeGeometries(Array.from({ length: 9 }, (_, i) => bentLeaf(0.42, 1.25, 0.55, 0.9 + 0.25 * (i % 2), i / 9 * Math.PI * 2 + 0.2 * (i % 3), 0.02)));
const bananaGeo = mergeGeometries([...Array.from({ length: 6 }, (_, i) => bentLeaf(0.75, 2.1, 0.7, 0.55 + 0.25 * (i % 2), i / 6 * Math.PI * 2, 0.6))]);
const stemGeo = new THREE.CylinderGeometry(0.06, 0.1, 1.2, 6).translate(0, 0.6, 0);
const monGeo = mergeGeometries(Array.from({ length: 7 }, (_, i) => bentLeaf(0.85, 1.0, 0.4, 0.75 + 0.3 * (i % 3) / 2, i / 7 * Math.PI * 2 + 0.4, 0.15 + 0.12 * (i % 2))));
const grassGeo = mergeGeometries(Array.from({ length: 7 }, (_, i) => bentLeaf(0.05, 0.55 + 0.2 * (i % 3), 0.5, 0.25 + 0.15 * (i % 2), i / 7 * Math.PI * 2, 0, 3)));
const palmGeo = mergeGeometries(Array.from({ length: 8 }, (_, i) => bentLeaf(0.9, 3.0, 0.9, 0.35 + 0.2 * (i % 2), i / 8 * Math.PI * 2, 0)));

// ---------- terrain: one extruded profile (x,y) along z ----------
{ const sh = new THREE.Shape(); const pts = [[-40, 0], [RX0, 0], [RX0 + 0.4, -1.5], [RX0 + 0.2, -3.2], [RX0 + 0.9, RF], [RX1 - 0.9, RF], [RX1 - 0.3, -3.0], [RX1 - 0.5, -1.2], [RX1, 0], [SL0, 0]];
  for (let i = 1; i <= 16; i++) { const x = SL0 + (SL1 - SL0) * i / 16; pts.push([x, gY(x)]); }
  pts.push([CE, G3], [CE + 0.3, G3 - 3], [CE - 0.2, G3 - 9], [CE + 0.4, G3 - 16], [CE, POOL - 1.5], [240, POOL - 1.5], [240, -45], [-40, -45]);
  sh.moveTo(...pts[0]); for (const p of pts.slice(1)) sh.lineTo(...p);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 90, bevelEnabled: false, steps: 1 }); geo.translate(0, 0, -60);
  const ter = new THREE.Mesh(geo, M(0xa09484, 1, false, { map: rockTex })); ter.receiveShadow = true; scene.add(ter);
  const soilM = M(0xffffff, 1, false, { map: soilTex });
  for (const [a, b, n] of [[-40, RX0, 1], [RX0 + 0.85, RX1 - 0.85, 1], [RX1, SL0, 1], [SL0, CE, 60]]) { const g = new THREE.PlaneGeometry(b - a, 90, n, 1); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (a + b) / 2; p.setY(i, (a > RX0 && b < RX1 ? RF : gY(Math.min(x, CE - 0.01))) + 0.01); uv.setXY(i, x, p.getZ(i)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, soilM); m.position.set((a + b) / 2, 0, -15); m.receiveShadow = true; scene.add(m); }
  // rock faces over the steep walls
  const rockM = M(0xaaa49a, 0.95, false, { map: rockTex });
  for (const [x0, x1, y0, y1] of [[RX0 - 0.1, RX0 + 1.0, RF, 0.02], [RX1 - 1.0, RX1 + 0.1, RF, 0.02], [CE - 0.5, CE + 0.5, POOL - 1.5, G3 + 0.02]]) {
    for (let i = 0; i < 15; i++) { const z = -60 + i * 3.6, s = 1.4 + rnd(i + x0) * 1.4; const r = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockM), lerp(x0, x1, rnd(i * 3 + x0)), lerp(y0, y1 - 1.5, rnd(i * 7 + x0)), z); r.scale.set(s * 0.7, s * 1.3, s); r.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); } }
  // trail
  for (const [a, b] of [[-30, RX0 - 0.3], [RX1 + 0.3, SL0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 3.2), std(0xffffff, 1, 0, { map: pathTex, transparent: true, depthWrite: false })); p.material.map = pathTex.clone(); p.material.map.needsUpdate = true; p.material.map.repeat.set(1, (b - a) / 6); p.material.map.rotation = Math.PI / 2; p.rotation.x = -Math.PI / 2; p.position.set((a + b) / 2, 0.012, 0); p.receiveShadow = true; scene.add(p); }
}
// water: ravine river (flows -z), waterfall, pool
const riverMat = std(0xffffff, 0.15, 0.1, { map: waterTex.clone(), transparent: true, opacity: 0.92, emissive: 0x0a2a2a, emissiveIntensity: 0.6 }); riverMat.map.needsUpdate = true; riverMat.map.repeat.set(1, 6);
{ const r = new THREE.Mesh(new THREE.PlaneGeometry(RIV1 - RIV0, 120), riverMat); r.rotation.x = -Math.PI / 2; r.position.set((RIV0 + RIV1) / 2, RF + 0.12, -30); r.receiveShadow = true; scene.add(r); }
const fallMat = std(0xffffff, 0.2, 0, { map: fallTex.clone(), transparent: true, opacity: 0.9, emissive: 0x9ad0d8, emissiveIntensity: 0.35, side: THREE.DoubleSide }); fallMat.map.needsUpdate = true; fallMat.map.repeat.set(2, 3);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(6, G3 - POOL + 0.5, 1, 20), fallMat); const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const u = (y + (G3 - POOL) / 2) / (G3 - POOL); p.setZ(i, 0); p.setX(i, p.getX(i)); p.setY(i, y); f.geometry.attributes.position.setXYZ(i, p.getX(i), y, 0); }
  f.rotation.y = Math.PI / 2; f.position.set(CE + 0.9, (G3 + POOL) / 2, -7.5); scene.add(f);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(13, 6), riverMat.clone()); ch.material.map = waterTex.clone(); ch.material.map.needsUpdate = true; ch.material.map.repeat.set(1, 2); ch.material.map.rotation = Math.PI / 2; ch.rotation.x = -Math.PI / 2; ch.position.set(CE - 6.5, G3 + 0.05, -7.5); scene.add(ch); CE_CH = ch; }
var CE_CH;
const poolMat = std(0x2a7a7a, 0.08, 0.2, { transparent: true, opacity: 0.88, emissive: 0x0a3030, emissiveIntensity: 0.6 });
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(100, 120), poolMat); p.rotation.x = -Math.PI / 2; p.position.set(CE + 50, POOL, -20); scene.add(p); }
const foamM = std(0xf4fbff, 0.4, 0, { emissive: 0xffffff, emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
const FOAM = []; for (let i = 0; i < 14; i++) FOAM.push(at(new THREE.Mesh(new THREE.SphereGeometry(0.6 + rnd(i) * 0.6, 10, 8), foamM), CE + 1 + rnd(i + 2) * 2.5, POOL, -7.5 + (rnd(i + 4) - 0.5) * 6, false));
// pool rock where he stands at the end
const ROCK = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), M(0x6a6658, 0.9, true, { map: rockTex })), 150.6, POOL - 0.25, -0.2); ROCK.scale.set(1.3, 0.7, 1.1);
for (let i = 0; i < 16; i++) { const r = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M(0x5a564a, 0.9, true, { map: rockTex })), CE + 3 + rnd(i) * 30, POOL - 0.3, -14 + rnd(i + 1) * 30); const s = 0.6 + rnd(i + 2) * 1.6; r.scale.set(s, s * 0.6, s); }
// ravine floor rocks + river stones
for (let i = 0; i < 60; i++) { const x = RX0 + 1 + rnd(i + 70) * (RX1 - RX0 - 2), z = -30 + rnd(i + 71) * 40; if (x > RIV0 - 0.5 && x < RIV1 + 0.5 && rnd(i) > 0.3) continue; const r = at(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), M(0x6a665a, 0.9, true, { map: rockTex })), x, RF, z); const s = 0.3 + rnd(i + 72) * 1.1; r.scale.set(s, s * 0.6, s); }

// ---------- vegetation ----------
const barkM = M(0xffffff, 0.95, false, { map: barkTex }), darkBark = M(0x8a7a6a, 0.95, false, { map: barkTex });
const canM = [M(0x2a5a1e), M(0x3a6e26), M(0x1e4416), M(0x4a7a2a)];
const PIV = [];   // branch anchor points for swinging vines
function tree(x, z, h, r, opts = {}) { const y0 = gY(x); const tr = at(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, h, 12), barkM), x, y0 + h / 2, z); tr.material = barkM;
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + rnd(x + k); const b = at(new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, r * 3.2, 4), darkBark), x + Math.cos(a) * r * 0.9, y0 + r * 1.2, z + Math.sin(a) * r * 0.9); b.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); b.scale.set(0.35, 1, 1); b.rotation.y = -a; }
  if (!opts.noCanopy) for (let k = 0; k < 7; k++) { const c = at(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), canM[(k + Math.floor(x)) % 4]), x + (rnd(x + k) - 0.5) * 6, y0 + h + (rnd(z + k) - 0.3) * 2, z + (rnd(x * 2 + k) - 0.5) * 6, false); const s = 2 + rnd(k + x) * 2.2; c.scale.set(s, s * 0.55, s); }
  return tr; }
function palm(x, z, h, lean) { const y0 = gY(x); let px = x, py = y0, pz = z; const segs = 7; for (let i = 0; i < segs; i++) { const nx = x + lean * Math.pow((i + 1) / segs, 2) * h * 0.25, ny = y0 + (i + 1) / segs * h; cylBetween([px, py, pz], [nx, ny, pz], 0.2 - i * 0.012, 0.19 - i * 0.012, barkM, 8); px = nx; py = ny; }
  const f = at(new THREE.Mesh(palmGeo, leafMat(LEAF.palm)), px, py, pz); f.rotation.y = rnd(x) * 6; for (let k = 0; k < 3; k++) at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), M(0x5a4020)), px + (k - 1) * 0.15, py - 0.2, pz + 0.1); }
// trail-side jungle: avoid the run corridor |z|<2.2 and the camera side z>9 near the path
const R = i => rnd(i * 1.37 + 0.11);
const FERN = [], BAN = [], MON = [], GRASS = [], STEM = [];
function dress(x0, x1, nT, seed) {
  for (let i = 0; i < nT; i++) { const x = lerp(x0, x1, (i + R(seed + i)) / nT), z = -4 - R(seed + i + 1) * 26; if (gY(x) < -1 && x > RX0 && x < RX1) continue; tree(x, z, 14 + R(seed + i + 2) * 10, 0.5 + R(seed + i + 3) * 0.7); }
  for (let i = 0; i < (x1 - x0) * 2.2; i++) { const x = lerp(x0, x1, R(seed + 100 + i)), side = R(seed + 200 + i); const z = side < 0.62 ? -2.2 - R(seed + 300 + i) * 16 : 2.2 + R(seed + 300 + i) * 6; const y = gY(x); if (x > RX0 - 0.5 && x < RX1 + 0.5) continue; if (x > CE - 0.6 && x < CE + 0.5) continue;
    const k = R(seed + 400 + i); if (k < 0.45) FERN.push([x, y, z, R(i) * 6, 0, 0, 0.7 + R(i + 9) * 0.8]); else if (k < 0.62) { BAN.push([x, y, z, R(i) * 6, 0, 0, 0.8 + R(i + 9) * 0.6]); STEM.push([x, y, z, 0, 0, 0, 0.8 + R(i + 9) * 0.6]); } else if (k < 0.8) MON.push([x, y, z, R(i) * 6, 0, 0, 0.8 + R(i + 9) * 0.7]); else GRASS.push([x, y, z, R(i) * 6, 0, 0, 0.8 + R(i + 9) * 0.6]); } }
dress(-30, RX0, 14, 1); dress(RX1, SL0, 7, 2); dress(SL0, CE, 6, 3);
for (let i = 0; i < 9; i++) palm(-25 + i * 8 + R(i) * 4, -3.2 - R(i + 1) * 3, 6 + R(i + 2) * 3, (R(i + 3) - 0.3) * 3);
for (let i = 0; i < 4; i++) palm(RX1 + 3 + i * 7, -3.5 - R(i + 5) * 3, 6 + R(i + 6) * 3, 1.5);
// ravine floor plants + giant trees whose branches hold the vines
for (let i = 0; i < 140; i++) { const x = RX0 + 1 + R(500 + i) * (RX1 - RX0 - 2), z = -30 + R(600 + i) * 38; if (x > RIV0 - 0.3 && x < RIV1 + 0.3) continue; const k = R(700 + i); (k < 0.5 ? FERN : k < 0.75 ? MON : GRASS).push([x, RF, z, R(i) * 6, 0, 0, 0.8 + R(i + 3) * 0.8]); }
instance(fernGeo, leafMat(LEAF.fern), FERN); instance(bananaGeo, leafMat(LEAF.banana), BAN); instance(stemGeo, M(0x4a6a24), STEM); instance(monGeo, leafMat(LEAF.monstera), MON); instance(grassGeo, leafMat(LEAF.fern, 0xb8d890), GRASS);
// ravine vine trees: trunks behind (z=-6), long branches towards the camera at y 7.6
const VP = [44.8, 54.3, 63.8, 73.3];    // vine pivots x
for (const x of VP) { cylBetween([x + 0.6, RF, -6.5], [x + 0.4, 12, -6.5], 0.75, 0.55, barkM, 12); cylBetween([x + 0.4, 7.2, -6.3], [x, 7.75, 2.2], 0.22, 0.12, barkM, 8);
  for (let k = 0; k < 5; k++) { const c = at(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), canM[k % 4]), x + (R(x + k) - 0.5) * 4, 11 + R(x + k + 1) * 3, -6 + (R(x + k + 2) - 0.5) * 5, false); c.scale.set(3, 1.6, 3); }
  for (let k = 0; k < 4; k++) { const l = at(new THREE.Mesh(bentLeaf(0.5, 0.9, 0.5, 1.2, R(k + x) * 6), leafMat(LEAF.dark)), x, 7.75, -5 + k * 1.8, false); } }
// cliff-top giant tree: branch reaches out over the void, the last vine hangs from it
const FPV = [CE + 2.8, 0.5];   // final vine pivot (x, y)
cylBetween([CE - 2.5, G3, -3.5], [CE - 2.2, 12, -3.5], 1.0, 0.7, barkM, 14); cylBetween([CE - 2.3, -1.5, -3.3], [FPV[0] + 0.4, FPV[1] + 0.25, 0], 0.35, 0.14, barkM, 10);
for (let k = 0; k < 8; k++) { const c = at(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), canM[k % 4]), CE - 2 + (R(k + 40) - 0.3) * 8, 10 + R(k + 41) * 4, -3 + (R(k + 42) - 0.5) * 6, false); c.scale.set(3.4, 1.8, 3.4); }
for (let k = 0; k < 6; k++) at(new THREE.Mesh(bentLeaf(0.5, 0.9, 0.5, 1.3, k), leafMat(LEAF.dark)), lerp(CE - 2, FPV[0], k / 5), lerp(-1.2, FPV[1] + 0.3, k / 5), lerp(-3.3, 0, k / 5), false);
// decorative hanging vines (static tubes merged)
{ const gs = []; const add = (x, y, z, L, n = 10) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3(x + 0.25 * Math.sin(u * 5 + x), y - L * u, z + 0.2 * Math.cos(u * 4 + z))); } gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.03 + 0.02 * rnd(x + z), 5)); };
  for (let i = 0; i < 70; i++) { const x = -25 + i * 2.4 + R(800 + i) * 2, z = -3 - R(900 + i) * 12; const y = gY(x) + 10 + R(i) * 4; if (x > RX0 && x < RX1 && z > -3) continue; add(x, y, z, 6 + R(i + 7) * 6); }
  for (const x of VP) for (let k = 0; k < 3; k++) add(x + (k - 1) * 0.5, 7.7, -4.5 + k * 1.6, 3 + k * 1.3);
  instance(mergeGeometries(gs), M(0x3a5a22), [[0, 0, 0]]); }
// fallen log (jump) and root arch (slide) on the far side, a leaf sled at the top of the slope
const LOGX = 95, ARCHX = 104;
{ const lg = cylBetween([LOGX, 0.32, -3.5], [LOGX, 0.3, 3.0], 0.32, 0.36, barkM, 14); for (let i = 0; i < 9; i++) at(new THREE.Mesh(new THREE.SphereGeometry(0.12 + R(i) * 0.1, 8, 6), M(0xd8c8a0)), LOGX + (R(i + 1) - 0.5) * 0.3, 0.55 + R(i + 2) * 0.1, -3 + i * 0.7);   // mushrooms
  for (let i = 0; i < 5; i++) { const m = at(new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 6, 0, 6.28, 0, 1.4), M(0xc0402a, 0.6)), LOGX + 0.25, 0.6, -2.4 + i * 1.1); m.scale.set(1, 0.6, 1); at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.25, 6), M(0xf0e8d8)), LOGX + 0.25, 0.48, -2.4 + i * 1.1); }
  const ar = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.28, 8, 20, Math.PI), barkM); ar.position.set(ARCHX, -0.95, 0); ar.rotation.y = Math.PI / 2; ar.castShadow = true; scene.add(ar);
  const ar2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.2, 8, 20, Math.PI), barkM); ar2.position.set(ARCHX + 0.5, -1.05, 0.3); ar2.rotation.y = Math.PI / 2 + 0.3; ar2.castShadow = true; scene.add(ar2);
  for (let k = 0; k < 6; k++) at(new THREE.Mesh(bentLeaf(0.4, 0.7, 0.6, 1.4, k), leafMat(LEAF.fern)), ARCHX, 0.75, -1.4 + k * 0.56, false); }
const SLED = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(0.95, 2.1, 1, 10); g.rotateX(-Math.PI / 2); g.rotateY(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, x > 0.4 ? 0.5 * Math.pow(x - 0.4, 2) : 0); } g.computeVertexNormals(); return g; })(), leafMat(LEAF.banana)); scene.add(SLED); SLED.castShadow = true;
// light shafts
const shaftM = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
for (let i = 0; i < 26; i++) { const x = -20 + i * 7 + R(i + 60) * 4, z = -3 - R(i + 61) * 10; const s = at(new THREE.Mesh(new THREE.PlaneGeometry(2 + R(i) * 3, 22), shaftM), x, gY(x) + 9, z, false); s.rotation.set(0, R(i + 62) * 0.6, -0.35); s.castShadow = false; }

// ---------- swing vines (rebuilt every frame) ----------
const vineM = M(0x4a6a26, 0.85, false); const vleafM = leafMat(LEAF.fern);
function mkVine() { const m = new THREE.Mesh(new THREE.BufferGeometry(), vineM); m.castShadow = true; scene.add(m); const lv = new THREE.InstancedMesh(bentLeaf(0.18, 0.32, 0.4, 0.8, 0), vleafM, 7); scene.add(lv); return { m, lv }; }
const _o = new THREE.Object3D();
function setVine(v, pts) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); v.m.geometry.dispose(); v.m.geometry = new THREE.TubeGeometry(c, 24, 0.045, 5); v.m.visible = true; v.lv.visible = true;
  for (let i = 0; i < 7; i++) { const p = c.getPoint(0.06 + i * 0.13); _o.position.copy(p); _o.rotation.set(0, i * 2.1, (i % 2 ? 1 : -1) * 0.8); _o.updateMatrix(); v.lv.setMatrixAt(i, _o.matrix); } v.lv.instanceMatrix.needsUpdate = true; }
const hangPts = (px, py, z, ang, L, tail = 0) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([px + Math.sin(ang) * L * u, py - Math.cos(ang) * L * u, z]); } if (tail > 0) { const e = pts[8]; pts.push([e[0] + 0.05, e[1] - tail * 0.5, z], [e[0] - 0.1, e[1] - tail, z]); } return pts; };
const VL = 7, VTOP = 7.5;
const vines = [...VP.map(() => mkVine()), ...VP.slice(0, 2).map(() => mkVine()), mkVine()];

// ---------- T-REX ----------
function makeRex() {
  const skin = std(0xffffff, 0.75, 0, { map: rexTex, flatShading: true }), belly = std(0xb8a878, 0.8, 0, { flatShading: true }), dark = M(0x2a2a18);
  const tooth = std(0xf4ecd8, 0.4), eyeM = std(0xffb020, 0.3, 0, { emissive: 0xff9a10, emissiveIntensity: 2.2 }), gum = M(0x7a2a2a, 0.6);
  const blob = (parent, sx, sy, sz, x, y, z, mat = skin, rz = 0, det = 2) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, det), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const root = new THREE.Group(); scene.add(root);
  const hip = new THREE.Group(); hip.position.set(0, 2.7, 0); root.add(hip);
  blob(hip, 2.5, 1.1, 0.85, 0.5, 0.25, 0, skin, 0.12); blob(hip, 2.0, 0.65, 0.7, 0.6, -0.35, 0, belly, 0.1);
  const chest = new THREE.Group(); chest.position.set(1.7, 0.45, 0); hip.add(chest); blob(chest, 1.15, 0.95, 0.75, 0.1, 0.1, 0, skin, 0.3); blob(chest, 0.9, 0.65, 0.6, 0.25, -0.3, 0, belly, 0.4);
  const neck = new THREE.Group(); neck.position.set(0.8, 0.6, 0); chest.add(neck); blob(neck, 0.95, 0.62, 0.58, 0.45, 0.25, 0, skin, 0.75);
  const head = new THREE.Group(); head.position.set(0.95, 0.75, 0); neck.add(head);
  blob(head, 0.78, 0.55, 0.52, 0.3, 0.12, 0); blob(head, 0.95, 0.36, 0.4, 1.1, 0.02, 0, skin, -0.06); blob(head, 0.5, 0.12, 0.42, 0.5, 0.42, 0, dark);      // cranium, snout, brow
  for (const s of [-1, 1]) { blob(head, 0.16, 0.08, 0.06, 0.58, 0.3, s * 0.4, dark, -0.2, 1); const e = blob(head, 0.075, 0.075, 0.04, 0.6, 0.22, s * 0.42, eyeM, 0, 1); blob(head, 0.02, 0.06, 0.02, 0.62, 0.22, s * 0.46, dark, 0, 0); blob(head, 0.05, 0.035, 0.03, 1.78, 0.18, s * 0.17, dark, 0, 1);
    for (let i = 0; i < 9; i++) { const tt = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.17 - 0.006 * i, 5), tooth); tt.rotation.z = Math.PI; tt.position.set(1.72 - i * 0.14, -0.27, s * (0.24 - i * 0.006)); head.add(tt); } }
  const jaw = new THREE.Group(); jaw.position.set(0.25, -0.18, 0); head.add(jaw); blob(jaw, 0.85, 0.17, 0.33, 0.75, -0.12, 0, skin, 0.04); blob(jaw, 0.75, 0.08, 0.26, 0.8, -0.02, 0, gum);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const tt = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 5), tooth); tt.position.set(1.42 - i * 0.14, 0.07, s * 0.2); jaw.add(tt); }
  const tongue = blob(jaw, 0.55, 0.06, 0.16, 0.7, 0.02, 0, M(0xb04a4a, 0.5));
  // spikes along the back
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), dark); c.position.set(1.6 - i * 0.42, 1.38 - Math.abs(i - 3) * 0.06, 0); hip.add(c); }
  // tiny arms
  const arms = []; for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.55, -0.45, s * 0.6); chest.add(sh); blob(sh, 0.3, 0.1, 0.1, 0.15, -0.15, 0, skin, -0.9, 1); const el = new THREE.Group(); el.position.set(0.3, -0.35, 0); sh.add(el); blob(el, 0.25, 0.07, 0.07, 0.18, 0, 0, skin, 0, 1);
    for (const d of [-0.04, 0.04]) { const cl = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 4), tooth); cl.position.set(0.44, -0.04, d); cl.rotation.z = -1.9; el.add(cl); } arms.push({ sh, el }); }
  // tail
  const tail = []; let par = hip, px = -1.6, r = 0.75; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(px, i === 0 ? 0.35 : 0, 0); par.add(g); const L = 0.95 - i * 0.05; const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, L, 9), skin); c.rotation.z = Math.PI / 2; c.position.x = -L / 2; c.castShadow = true; g.add(c);
    if (i < 6) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 4), dark); sp.position.set(-L / 2, r * 0.85, 0); g.add(sp); } tail.push(g); par = g; px = -L; r *= 0.74; }
  // legs: hip -> knee -> ankle -> toes (rest pose bent like a bird)
  const legs = []; for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(0.25, 2.65, s * 0.72); root.add(h); blob(h, 0.62, 0.95, 0.42, 0.1, -0.5, 0, skin, -0.25);
    const kn = new THREE.Group(); kn.position.set(0.35, -1.2, 0); h.add(kn); blob(kn, 0.26, 0.62, 0.24, -0.2, -0.5, 0, skin, -0.35);
    const an = new THREE.Group(); an.position.set(-0.42, -1.05, 0); kn.add(an); blob(an, 0.14, 0.42, 0.15, 0.05, -0.32, 0, skin, 0.15, 1);
    const ft = new THREE.Group(); ft.position.set(0.1, -0.68, 0); an.add(ft); for (const dz of [-0.13, 0, 0.13]) { const toe = blob(ft, 0.3, 0.08, 0.07, 0.25, 0, dz, skin, 0, 1); const cl = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 4), tooth); cl.rotation.z = -Math.PI / 2; cl.position.set(0.58, -0.02, dz); ft.add(cl); }
    blob(ft, 0.1, 0.06, 0.06, -0.15, 0.02, 0, skin, 0, 1); legs.push({ h, kn, an, ft }); }
  return { root, hip, chest, neck, head, jaw, tongue, tail, legs, arms, eyeM };
}
const rex = makeRex();
const _fp = new THREE.Vector3();
// pose: ph gait phase, run 0..1, jaw 0..1, roar 0..1, lunge 0..1 (head forward/down), lift (head up), yaw (head turn)
function poseRex(x, y, z, P) { const { ph = 0, run = 1, jaw = 0, roar = 0, lunge = 0, pitch = 0, yaw = 0, t = 0, look = 0 } = P; const r = rex;
  r.root.position.set(x, y, z); r.root.rotation.set(0, P.ry || 0, 0);
  const s = Math.sin(ph), c = Math.cos(ph); const st = run * 0.55, bob = run * 0.12;
  r.hip.rotation.z = pitch + 0.04 * Math.sin(2 * ph) * run - 0.1 * lunge + 0.25 * roar * 0 + 0.06 * roar;
  r.chest.rotation.z = 0.08 * roar - 0.05 * lunge + 0.03 * Math.sin(2 * ph + 0.5) * run;
  r.neck.rotation.z = -0.25 * lunge + 0.25 * roar + look * 0.25 + 0.05 * Math.sin(2 * ph + 1) * run; r.neck.rotation.y = yaw * 0.5;
  r.head.rotation.z = -0.35 * lunge + 0.45 * roar + look * 0.2 + 0.05 * Math.sin(2 * ph + 1.4) * run; r.head.rotation.y = yaw * 0.5; r.head.rotation.x = 0.06 * Math.sin(t * 3) * (1 - run);
  r.head.position.x = 0.95 + 0.6 * lunge;
  r.jaw.rotation.z = -(0.06 + 0.9 * jaw + 0.06 * Math.sin(t * 40) * roar);
  r.tail.forEach((g, i) => { g.rotation.y = (0.06 + 0.04 * i) * Math.sin(ph * (run > 0.2 ? 1 : 0.3) + t * (run > 0.2 ? 0 : 1.6) - i * 0.5); g.rotation.z = (i === 0 ? 0.12 : 0.03) + 0.04 * Math.sin(2 * ph - i * 0.6) * run + 0.08 * lunge; });
  r.arms.forEach((a, i) => { a.sh.rotation.z = 0.2 * Math.sin(ph * 2 + i) * run - 0.3 * roar; a.el.rotation.z = -0.4 - 0.3 * roar; });
  r.legs.forEach((L, i) => { const p = ph + i * Math.PI; const sw = Math.sin(p), lift = Math.max(0, Math.cos(p)); L.h.rotation.z = 0.15 + st * sw + 0.15 * lunge; L.kn.rotation.z = -0.15 - (0.9 * run + 0.1) * lift * 0.8 - 0.1 * (1 - run); L.an.rotation.z = 0.25 + 0.6 * lift * run; L.ft.rotation.z = -0.25 - L.h.rotation.z - L.kn.rotation.z - L.an.rotation.z; });
  // put the lowest toe on the ground
  r.root.updateMatrixWorld(true); let mn = 1e9; for (const L of r.legs) { L.ft.getWorldPosition(_fp); mn = Math.min(mn, _fp.y); } r.root.position.y += y - mn + 0.06 + (P.air || 0);
}
const snout = () => { rex.head.updateMatrixWorld(true); V5.set(1.85, 0, 0); return rex.head.localToWorld(V5.clone()); };

// ---------- lights ----------
scene.background = skyTex; scene.fog = new THREE.FogExp2(0x86a882, 0.022);
const hemi = new THREE.HemisphereLight(0xd8f0c0, 0x2a3a18, 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0c8, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
const rim = new THREE.PointLight(0xffe0b0, 0, 14, 1.4); scene.add(rim);
renderer.toneMappingExposure = 1.2;

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.65)'; hero.glowK = 0.4; hero.acc = 'hero'; setBulk(hero, 0.1);
const CREW = [
  { acc: 'hat', tag: 'HID', bulk: 0.14 },       // A — hides in a bush
  { acc: 'glasses', tag: 'LOOKED BACK', bulk: 0.06 },   // B — trips looking back
  { acc: 'cap', tag: 'FROZE', bulk: 0.12 },     // C — freezes at the edge
  { acc: 'hair', tag: 'LET GO', bulk: 0.04 },   // D — lets go of the vine
].map(o => { const c = makeChar(false); c.acc = o.acc; c.tagTxt = o.tag; c.glowCol = 'rgba(255,255,255,0.2)'; setBulk(c, o.bulk); return c; });
const [A, B, C, D] = CREW; const ALL = [hero, ...CREW];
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

// ---------- timeline ----------
const V = 5.8, X0 = -1.8 + 1.1 * 3.2;              // hero run speed, where the group stopped
const walkX = t => -1.8 + 1.1 * Math.min(t, 3.2) + (t > 3.2 ? 0.25 * easeOut(prog(t, 3.2, 3.6)) - 0.25 : 0);
const runX = (t, off = 0) => (t < 5.4 ? X0 + V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + V * (t - 5.2)) + off;
// vines: grab at TG[k], swing SW s, release, fly to the next
const TG = [12.65, 14.0, 15.35, 16.7], SW = 0.8, TREL = 17.5, TLAND = 18.15, XLAND = 85.5;
const THR = 0.8, thS = u => THR * Math.sin(u * 1.25) / Math.sin(1.25);
const vHand = (k, th) => [VP[k] + Math.sin(th) * VL, VTOP - Math.cos(th) * VL];
const runX2 = t => XLAND + V * (t - TLAND);                      // far side of the ravine
const TLOG = [19.58, 20.0], TSLD = [21.05, 21.7], TSLED = [22.72, 22.95, 25.0, 25.6];
const sledX = t => t < TSLED[1] ? 112.6 : t < TSLED[2] ? lerp(112.6, SL1, Math.pow(prog(t, TSLED[1], TSLED[2]), 1.35)) : lerp(SL1, 131, easeOut(prog(t, TSLED[2], TSLED[3])));
const XEDGE = CE - 0.55;
const runX3 = t => t < 26.8 ? 131 + V * (t - 25.85) : t < 27.35 ? 131 + V * 0.95 + V * (t - 26.8) - V * Math.pow(t - 26.8, 2) / 1.1 : lerp(131 + V * 0.95 + V * 0.275, XEDGE, ease(prog(t, 27.5, 28.1)));
const FPR = Math.hypot(CE + 0.69 - FPV[0], -4.4 - FPV[1]), FTH0 = Math.atan2(CE + 0.69 - FPV[0], FPV[1] + 4.4), FTH1 = 1.15;
const TF = [32.85, 33.0, 34.2, 36.0];          // jump, grab, release, splash
const fHand = th => [FPV[0] + Math.sin(th) * FPR, FPV[1] - Math.cos(th) * FPR];
// rex keyframes [t, x]; y follows the ground except two jumps
const REXK = [[0, -19], [3.45, -19], [4.3, -11.2], [5.0, -11], [8.8, 12.4], [9.15, 13.0], [11.15, 26.6], [11.45, 27.6], [13.25, 39.0], [13.55, 39.6], [13.95, 46], [16.55, 68.0], [16.95, 68.8], [19.2, 81.6], [20.0, 86.0], [23.0, 106], [23.9, 112], [26.0, 127], [27.5, 129.5], [32.8, 133], [33.3, 134.3], [34.2, 134.6], [35.6, 137.0], [40, 137.1]];
const kx = t => { for (let i = REXK.length - 2; i >= 0; i--) if (t >= REXK[i][0]) { const [a, xa] = REXK[i], [b, xb] = REXK[i + 1]; return lerp(xa, xb, prog(t, a, b)); } return REXK[0][1]; };
const RDT = 1 / 240, RN = Math.ceil(41 / RDT), RPH = new Float32Array(RN), RSP = new Float32Array(RN);
{ let ph = 0; for (let i = 0; i < RN; i++) { const t = i * RDT, v = (kx(t + RDT) - kx(t)) / RDT; RSP[i] = v; ph += Math.abs(v) * RDT * 2 * Math.PI / 4.6 + (Math.abs(v) < 0.3 ? 0 : 0); RPH[i] = ph; } }
const tab = (arr, t) => { const f = clamp(t, 0, 40.9) / RDT, i = Math.floor(f); return lerp(arr[i], arr[Math.min(RN - 1, i + 1)], f - i); };
const arcY = (t, a, b, y0, y1, h) => { const u = prog(t, a, b); return lerp(y0, y1, u) + h * 4 * u * (1 - u); };
function rexState(t) { const x = kx(t); let y = gY(x); if (x > RX0 - 0.5 && x < RX1 + 0.5) y = RF; if (t > 13.55 && t < 13.95) y = arcY(t, 13.55, 13.95, 0, RF, 1.2); if (t > 19.2 && t < 20.0) y = arcY(t, 19.2, 20.0, RF, 0, 2.2); if (t <= 13.55 && x < RX0 + 0.5) y = 0;
  const sp = Math.abs(tab(RSP, t)); const run = clamp(sp / 6); let z = lerp(-5.5, -0.45, ease(prog(t, 3.45, 4.5))); if (t > 13.5 && t < 19.5) z = -0.2;
  const P = { ph: tab(RPH, t), run, t, jaw: 0, roar: 0, lunge: 0, look: 0, yaw: 0, pitch: 0, ry: 0 };
  if (x > SL0 && x < SL1) P.pitch = -0.18 * Math.sin(Math.PI * (x - SL0) / (SL1 - SL0));
  const snap = (a, b, k = 1) => { const u = prog(t, a, b); if (u <= 0 || u >= 1) return; P.jaw = Math.max(P.jaw, u < 0.6 ? Math.sin(Math.PI / 2 * u / 0.6) : 1 - prog(u, 0.6, 0.72)); P.lunge = Math.max(P.lunge, k * Math.sin(Math.PI * u)); };
  const roar = (a, b) => { const w = win(t, a, b, 0.22); if (w <= 0) return; P.roar = Math.max(P.roar, w); P.jaw = Math.max(P.jaw, w * 0.95); };
  roar(4.15, 4.95); roar(20.0, 20.9); roar(30.2, 31.5); roar(36.1, 37.8);
  snap(8.62, 9.05); P.yaw += 0.5 * win(t, 8.5, 9.2, 0.15); snap(11.0, 11.45); snap(13.1, 13.5);
  { const u = win(t, 16.4, 17.0, 0.15); P.look = Math.max(P.look, u); if (t > 16.5 && t < 16.95) { const v = prog(t, 16.5, 16.95); P.jaw = Math.max(P.jaw, v < 0.6 ? Math.sin(Math.PI / 2 * v / 0.6) : 1 - prog(v, 0.6, 0.72)); P.air = 1.1 * Math.sin(Math.PI * v); } }
  snap(32.82, 33.35, 1.3);
  if (t > 27.5 && t < 32.8) { P.run = 0.25; P.look = 0.15 * Math.sin(t * 1.3); }
  if (t > 33.35) P.run = 0; if (t < 3.8) P.run = 0.15;
  return { x, y, z, P };
}
const PUD = [4.3, 0.5];   // puddle on the trail
{ const p = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), std(0x3a5258, 0.04, 0.4, { transparent: true, opacity: 0.85 })); p.rotation.x = -Math.PI / 2; p.position.set(PUD[0], 0.016, PUD[1]); p.scale.set(1.4, 1, 1); scene.add(p); }
// the bush where A hides
const BUSHX = 17.0; { const b = at(new THREE.Mesh(bananaGeo, leafMat(LEAF.banana)), BUSHX + 0.35, 0, 2.15); b.scale.set(0.8, 0.75, 0.8); const m = at(new THREE.Mesh(monGeo, leafMat(LEAF.monstera)), BUSHX + 0.5, 0, 2.3); m.scale.setScalar(1.25); BUSH = [b, m]; }
var BUSH;
// emerging spot: big banana plants that hide the rex at the start
for (let i = 0; i < 6; i++) { const b = at(new THREE.Mesh(bananaGeo, leafMat(LEAF.banana)), -8.5 - i * 0.9, 0, -1.6 - (i % 3) * 1.1); b.scale.setScalar(1.3 + 0.2 * (i % 2)); (BUSH2 = BUSH2 || []).push(b); }
var BUSH2;

let fx = [], bubbles = [];
const tagFx = (c, t, a, b, x, y, z) => { if (t > a && t < b) fx.push(['tag', c.tagTxt, x, y, z, win(t, a, b, 0.15)]); };
function survivors(t) { return 5 - (t > 8.95) - (t > 11.3) - (t > 13.38) - (t > 14.4); }

function story(t) { reset(); fx = []; bubbles = [];
  for (const v of vines) { v.m.visible = false; v.lv.visible = false; }
  SLED.visible = true; SLED.position.set(112.6, 0.04, 0); SLED.rotation.set(0, 0, 0);
  // ---- rex ----
  const R = rexState(t); rex.root.visible = t > 3.3; poseRex(R.x, R.y, R.z, R.P);
  for (const b of BUSH2) { const k = t > 3.7 && t < 4.6 ? Math.sin(t * 40) * 0.08 * win(t, 3.7, 4.6, 0.1) : 0; b.rotation.z = k; b.rotation.x = k * 0.7; }
  for (const b of BUSH) { const k = win(t, 8.6, 9.3, 0.1) * Math.sin(t * 50) * 0.12; b.rotation.z = k; }
  // ---- vines (hanging, swung, released) ----
  const vineAng = (k, tg, tr) => t < tg ? 0.03 * Math.sin(t * 1.3 + k) : t < tr ? thS(prog(t, tg, tr)) : THR * Math.cos((t - tr) * 2.6) * Math.exp(-(t - tr) * 0.7);
  VP.forEach((px, k) => setVine(vines[k], hangPts(px, VTOP, 0, vineAng(k, TG[k], TG[k] + SW), VL, 0.8)));
  // D's vines (z=-1.3): grabs 1 and 2, lets go on 2
  const DT_ = -0.06; setVine(vines[4], hangPts(VP[0] + 0.15, VTOP, -1.3, vineAng(0, TG[0] + DT_, TG[0] + DT_ + SW), VL, 0.8));
  { const tg = TG[1] + DT_, a = t < tg ? 0.03 * Math.sin(t * 1.1) : t < 14.38 ? thS(prog(t, tg, tg + SW)) : thS(prog(14.38, tg, tg + SW)) * Math.cos((t - 14.38) * 2.4) * Math.exp(-(t - 14.38) * 0.6); setVine(vines[5], hangPts(VP[1] + 0.15, VTOP, -1.3, a, VL, 0.8)); }
  // final vine: draped over the cliff edge until grabbed
  { const v = vines[6]; if (t < TF[1]) { const e = [CE + 0.05, G3 + 0.05, 0]; const pts = []; for (let i = 0; i <= 6; i++) pts.push(lerp3([FPV[0], FPV[1], 0], e, i / 6).map((q, j) => q + (j === 0 ? 0.15 * Math.sin(i / 6 * Math.PI) : 0))); pts.push([CE + 0.12, G3 - 1.2, 0.05], [CE + 0.2, G3 - 2.6, 0.1]); setVine(v, pts); }
    else { const th = t < TF[2] ? lerp(FTH0, FTH1, (1 - Math.cos(Math.PI * prog(t, TF[1], TF[2]))) / 2) : FTH1 * Math.cos((t - TF[2]) * 1.8) * Math.exp(-(t - TF[2]) * 0.5); const h = fHand(th); const pts = hangPts(FPV[0], FPV[1], 0, th, FPR, 2.4); setVine(v, pts); } }
  // ---- hero ----
  heroAt(t);
  crewAt(t);
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 4.6, 1.3, 1.7], look: [x - 1.5, 0.95, -0.2], fov: 50 }; }
  else if (t < 3.3) cam = { cp: [PUD[0] + 1.5, 0.45, PUD[1] + 0.6], look: [PUD[0] - 1.6, 0.3, PUD[1] - 0.4], fov: 48 };
  else if (t < D1) cam = { cp: [hx + 4.6, 1.9 + 0.2 * prog(t, 3.3, 4.8), 2.7], look: [hx - 6, 2.4, -1.2], fov: 56 };
  else if (t < 7.6) cam = { cp: [hx + 5.2, 1.5, 1.9], look: [hx - 4.5, 2.1, -0.3], fov: 56 };
  else if (t < 9.6) cam = { cp: [BUSHX + 5.6, 2.0, 8.6], look: [BUSHX - 1.6, 1.7, 0.6], fov: 52 };
  else if (t < 12.15) cam = { cp: [hx + 5.0, 1.4, -1.9], look: [hx - 4.5, 1.9, 0.2], fov: 56 };
  else if (t < 13.6) cam = { cp: [RX0 + 3.6, 1.1, 3.9], look: [RX0 - 3, 1.5, -0.2], fov: 56 };
  else if (t < 18.4) cam = { cp: [hx + 0.6, 0.9, 8.2], look: [hx + 0.6, 0.1, -0.5], fov: 60 };
  else if (t < 22.7) cam = { cp: [hx + 5.0, 1.4, 1.9], look: [hx - 4.2, 1.7, -0.2], fov: 56 };
  else if (t < 25.7) cam = { cp: [hx + 4.6, hy + 0.9, 2.8], look: [hx - 3, hy + 0.5, -0.2], fov: 56 };
  else if (t < 27.5) cam = { cp: [CE + 3.2, G3 + 1.6, 2.3], look: [CE - 4.5, G3 + 1.5, -0.3], fov: 56 };
  else if (t < 30.0) cam = { cp: [CE + 3.3, G3 + 0.4, 4.2], look: [CE - 0.6, G3 - 0.2, -0.5], fov: 76 };
  else if (t < 32.78) cam = { cp: [CE + 2.9, G3 + 0.9, 1.8], look: [CE - 3.5, G3 + 3.0, -0.3], fov: 62 };
  else if (t < 36.2) { const cx = clamp(hx + 1.0, CE - 3, 160), cy = Math.max(hy, POOL + 4); cam = { cp: [cx, cy + 0.8, 9.5], look: [cx, cy - 0.5, -1], fov: 60 }; }
  else if (t < 37.5) cam = { cp: [152.5, POOL + 11, 6.5], look: [138.5, G3 + 1.0, -0.6], fov: 50 };
  else cam = { cp: [154.4, POOL + 1.5, 3.5], look: [148.6, POOL + 2.6, -1.5], fov: 50 };
  scene.fog.density = t > 32.78 ? 0.011 : 0.022;
  // sun follows the shot
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 7, cam.look[1] + 16, cam.look[2] + 9);
  return cam;
}

function heroAt(t) { const z = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.35, 3.75)); const f = [Math.cos(Math.PI * turn), 0, Math.sin(Math.PI * turn) * 0.3]; runAt(hero, x, z, t > 4.15 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.15, 4.35)) : breathe(LOOKBACK, t), f); return; }
  if (t < 12.37) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z, runPose(x * Math.PI / 1.15, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TG[0]) { const u = prog(t, 12.37, TG[0]); const x0 = runX(12.37); const h0 = [x0 + 0.4, 1.25], h1 = [VP[0], VTOP - VL]; handsAt(hero, [lerp(h0[0], h1[0], u), lerp(h0[1], h1[1], u) + 0.8 * Math.sin(Math.PI * u), z], mixPose(JUMP, FLY(1), u), [lerp(0.3, 0, u), 1]); return; }
  for (let k = 0; k < 4; k++) { const a = TG[k], b = a + SW, c = k < 3 ? TG[k + 1] : TLAND;
    if (t >= a && t < b) { const u = prog(t, a, b), th = thS(u); const h = vHand(k, th); const tuck = k === 3 ? win(t, 16.45, 17.05, 0.15) : 0; handsAt(hero, [h[0], h[1], z], HANG(u, tuck), [-Math.sin(th), Math.cos(th)]); return; }
    if (t >= b && t < c) { const u = prog(t, b, c); const h0 = vHand(k, THR);
      if (k < 3) { const h1 = vHand(k + 1, 0); handsAt(hero, [lerp(h0[0], h1[0], u), lerp(h0[1], h1[1], u) + 0.7 * 4 * u * (1 - u), z], FLY(u), [lerp(-Math.sin(THR), 0.25, u), 1]); return; }
      const p0 = [h0[0] - 0.55, h0[1] - 0.75], p1 = [XLAND, 0.47]; const y = lerp(p0[1], p1[1], u) + 1.0 * 4 * u * (1 - u); pelAt(hero, [lerp(p0[0], p1[0], u), y, z], mixPose(FLY(1), JUMP, u)); return; } }
  if (t < 22.72) { const x = runX2(t); let p = runPose(x * Math.PI / 1.15); let y;
    if (t < TLAND + 0.22) p = mixPose(CROUCHJ, p, prog(t, TLAND, TLAND + 0.22));
    if (t > TLOG[0] && t < TLOG[1]) { y = arcY(t, TLOG[0], TLOG[1], 0, 0, 0.75); p = mixPose(p, JUMP, win(t, TLOG[0], TLOG[1], 0.1)); }
    if (t > TSLD[0] && t < TSLD[1]) { const w = win(t, TSLD[0], TSLD[1], 0.12); p = mixPose(p, SLIDE, w); runAt(hero, x, z, p, [1, 0, 0]); hero.root.position.y -= 0.28 * w; return; }
    runAt(hero, x, z, p, [1, 0, 0], y); return; }
  if (t < TSLED[3]) { const sx = sledX(t); const sy = gY(sx); const dy = (gY(sx + 0.3) - gY(sx - 0.3)) / 0.6; const ang = Math.atan(dy);
    SLED.position.set(sx, sy + 0.04, 0); SLED.rotation.set(0, 0, ang);
    if (t < TSLED[1]) { const u = prog(t, TSLED[0], TSLED[1]); pelAt(hero, [lerp(runX2(TSLED[0]), sx - 0.2, u), 0.47 + 0.5 * Math.sin(Math.PI * u) - 0.25 * u, z], mixPose(runPose(1), SLED_P(t), u)); return; }
    pelAt(hero, [sx - 0.2 * Math.cos(ang), sy + 0.2, z], SLED_P(t), [Math.cos(ang), Math.sin(ang), 0], [-Math.sin(ang), Math.cos(ang), 0]); return; }
  if (t < 25.85) { const u = prog(t, TSLED[3], 25.85); runAt(hero, lerp(131, 131.2, u), z, mixPose(SLED_P(t), CROUCHJ, u), [1, 0, 0], G3 + 0.25 * Math.sin(Math.PI * u)); return; }
  if (t < 27.5) { const x = runX3(t); let p = runPose(x * Math.PI / 1.15); if (t > 26.8) p = mixPose(p, SKID, prog(t, 26.8, 27.0) * (1 - prog(t, 27.3, 27.5))); runAt(hero, x, z, p); return; }
  if (t < 30.0) { const x = runX3(t); runAt(hero, x, z, t < 28.1 ? walkPose(x * Math.PI / 0.62) : EDGE_LOOK(t)); return; }
  if (t < 32.4) { const turn = ease(prog(t, 30.0, 30.35)); const f = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    let p = BACKED(t); if (t > 31.4) { p = mixPose(p, SPOT, win(t, 31.4, 32.4, 0.25)); } runAt(hero, XEDGE - 0.1 * prog(t, 30, 30.6), z, p, t > 31.5 ? [Math.cos(Math.PI * (1 - ease(prog(t, 31.5, 31.9)) * 0.5)), 0, 0.5] : f); return; }
  if (t < TF[0]) { const turn = ease(prog(t, 32.4, 32.6)); runAt(hero, XEDGE - 0.1, z, mixPose(SPOT, CROUCHJ, prog(t, 32.4, 32.7)), [Math.cos(Math.PI * 0.5 * (1 - turn)), 0, 0.5 * (1 - turn)]); return; }
  if (t < TF[1]) { const u = prog(t, TF[0], TF[1]); handsAt(hero, [lerp(XEDGE + 0.3, CE + 0.69, u), lerp(G3 + 1.3, -4.4, u) + 0.4 * Math.sin(Math.PI * u), z], mixPose(JUMP, FLY(1), u), [lerp(0.3, -Math.sin(FTH0), u), 1]); return; }
  if (t < TF[2]) { const u = prog(t, TF[1], TF[2]); const th = lerp(FTH0, FTH1, (1 - Math.cos(Math.PI * u)) / 2); const h = fHand(th); handsAt(hero, [h[0], h[1], z], HANG(u), [-Math.sin(th), Math.cos(th)]); return; }
  if (t < TF[3]) { const tau = t - TF[2], T = TF[3] - TF[2]; const h = fHand(FTH1); const p0 = [h[0] + 0.6, h[1] - 0.75]; const vy = 4.2; const g = 2 * (p0[1] + vy * T - (POOL - 0.2)) / (T * T);
    const x = lerp(p0[0], 151, tau / T), y = p0[1] + vy * tau - 0.5 * g * tau * tau; const ph = 3 * Math.PI * ease(prog(t, TF[2] + 0.05, 35.35)); const up = [-Math.sin(ph), Math.cos(ph), 0], fw = [Math.cos(ph), Math.sin(ph), 0];
    const pose = t < 35.0 ? mixPose(HANG(1), TUCK, prog(t, TF[2], TF[2] + 0.25)) : mixPose(TUCK, DIVE, prog(t, 35.0, 35.3)); pelAt(hero, [x, y, z], pose, fw, up); return; }
  if (t < 36.7) return;   // under water
  if (t < 37.5) { const u = prog(t, 36.7, 37.5); pelAt(hero, [lerp(148.2, 150.0, u), POOL - 0.2 + 0.1 * Math.sin(t * 7), lerp(-1.0, 0.5, u)], SWIM(t), [0.5, 0, -0.85]); hero.clipY = POOL; return; }
  if (t < 38.3) { const u = prog(t, 37.5, 38.3); pelAt(hero, [lerp(150.0, 150.5, u), lerp(POOL - 0.1, POOL + 0.47 + 0.4, ease(u)), lerp(0.5, -0.1, u)], CLIMB(u), [0.6, 0, -0.8]); hero.clipY = POOL; return; }
  runAt(hero, 150.5, -0.1, FIST(t), [0.62, 0, 0.78], POOL + 0.4);
}

function crewAt(t) {
  const OFF = { C: [1.2, 0.55], D: [0.5, -0.85], A: [-0.9, 0.8], B: [-1.6, -0.5] }, ROFF = { C: [1.4, 0.6], D: [0.6, -1.0], A: [-1.0, 0.9], B: [-2.6, -0.6] };
  for (const [c, key] of [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']]) {
    const [ox, oz] = OFF[key];
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1)); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.3 + 0.05 * ox, 3.7 + 0.05 * ox)); runAt(c, x, oz, t > 4.15 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.15, 4.4)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const [rx, rz] = ROFF[key]; const turn = 1 - ease(prog(t, 5.0, 5.25)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    const ox2 = lerp(ox, rx, prog(t, 5, 7)), oz2 = lerp(oz, rz, prog(t, 5, 7));
    if (key === 'A') { if (t < 7.6) { const x = runX(t, ox2); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 0.7), f0); continue; }
      if (t < 7.85) { const u = prog(t, 7.6, 7.85); const x0 = runX(7.6, ox2); runAt(c, lerp(x0, BUSHX, u), lerp(oz2, 1.55, u), mixPose(runPose(x0 * 3), HIDE(t), u), [1, 0, 0.6]); continue; }
      if (t < 8.97) { show(c); applyPose(c, HIDE(t)); orient(c, [0.6, 0, 0.8]); pelvisAt(c, [BUSHX, 0.25, 1.55]); continue; }
      tagFx(c, t, 8.97, 10.3, BUSHX, 1.0, 1.55); continue; }
    if (key === 'B') { if (t < 10.15) { const x = runX(t, ox2); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 1.9, 1, prog(t, 8, 10))); continue; }
      const x0 = runX(10.15, ox2);
      if (t < 10.55) { const u = prog(t, 10.15, 10.3); runAt(c, x0 + 0.4 * easeOut(prog(t, 10.15, 10.4)), rz, breathe(LOOKBACK, t), [Math.cos(Math.PI * u), 0, 0.4 * Math.sin(Math.PI * u)]); c.grey = 0; continue; }
      if (t < 11.28) { const u = prog(t, 10.55, 10.85); if (u < 1) runAt(c, x0 + 0.4 + 0.5 * u, rz, mixPose(runPose(2), JUMP, u), [1, 0, 0], 0.15 * Math.sin(Math.PI * u)); else pelAt(c, [x0 + 1.15, 0.12, rz], PRONE, [0, -1, 0], [1, 0, 0]); continue; }
      tagFx(c, t, 11.28, 12.15, x0 + 1.0, 0.7, rz); continue; }
    if (key === 'C') { const xe = RX0 - 0.45; if (t < 12.1) { const x = Math.min(xe, runX(t, ox2)); runAt(c, x, oz2, runX(t, ox2) > xe - 0.3 ? SKID : runPose(x * Math.PI / 1.15 + 3)); continue; }
      if (t < 13.36) { runAt(c, xe, rz, SCARED(t), [-1, 0, 0.3]); continue; }
      tagFx(c, t, 13.36, 15.0, xe, 1.4, rz); continue; }
    if (key === 'D') { const z = -1.3;
      if (t < 12.31) { const x = runX(t, ox2); runAt(c, x, oz2, runPose(x * Math.PI / 1.15 + 4.4), f0); continue; }
      const a0 = TG[0] - 0.06; if (t < a0) { const u = prog(t, 12.31, a0); const x0 = runX(12.31, ox2); handsAt(c, [lerp(x0 + 0.4, VP[0] + 0.15, u), lerp(1.25, 0.5, u) + 0.8 * Math.sin(Math.PI * u), lerp(oz2, z, u)], mixPose(JUMP, FLY(1), u), [0, 1]); continue; }
      if (t < a0 + SW) { const u = prog(t, a0, a0 + SW), th = thS(u); const h = vHand(0, th); handsAt(c, [h[0] + 0.15, h[1], z], HANG(u), [-Math.sin(th), Math.cos(th)]); continue; }
      const b1 = TG[1] - 0.06; if (t < b1) { const u = prog(t, a0 + SW, b1); const h0 = vHand(0, THR), h1 = vHand(1, 0); handsAt(c, [lerp(h0[0], h1[0], u) + 0.15, lerp(h0[1], h1[1], u) + 0.7 * 4 * u * (1 - u), z], FLY(u), [lerp(-Math.sin(THR), 0.25, u), 1]); continue; }
      if (t < 14.38) { const u = prog(t, b1, b1 + SW), th = thS(u); const h = vHand(1, th); handsAt(c, [h[0] + 0.15, h[1], z], HANG(u, 0), [-Math.sin(th), Math.cos(th)]); c.lastH = h; continue; }
      if (t < 14.95) { const u = prog(t, 14.38, 14.95); const h = vHand(1, thS(prog(14.38, b1, b1 + SW))); pelAt(c, [h[0] + 0.15 + 0.9 * u, lerp(h[1] - 0.9, RF + 0.2, u * u), z], mixPose(HANG(0.5), { ...FLY(0), aL: [2.6, 0.8, 0.2, 0], aR: [2.8, 0.7, 0.2, 0] }, prog(u, 0, 0.3))); continue; }
      if (t < 16.4) { const u = prog(t, 14.95, 16.4); const h = vHand(1, thS(prog(14.38, b1, b1 + SW))); pelAt(c, [h[0] + 1.05, RF + 0.05 + 0.06 * Math.sin(t * 9), z - 6 * u], SWIM(t * 1.5), [0.2, 0, -1]); c.clipY = RF + 0.12; c.grey = prog(t, 14.95, 15.3); c.alpha = 1 - prog(t, 15.9, 16.4); }
      tagFx(c, t, 14.42, 16.2, 57.8, 1.2, z); continue; }
  }
  // grey + tag as they quit
  if (t > 8.62 && t < 8.97) { A.grey = prog(t, 8.62, 8.85); A.tag = A.tagTxt; A.tagCol = '#ff2a3d'; }
  if (t > 10.55 && t < 11.28) { B.grey = prog(t, 10.6, 10.9); B.tag = B.tagTxt; }
  if (t > 12.4 && t < 13.36) { C.grey = prog(t, 12.5, 12.9); C.tag = C.tagTxt; }
  if (t > 14.38 && t < 14.95) { D.grey = prog(t, 14.4, 14.7); D.tag = D.tagTxt; }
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
  if (kind === 'ripple') { const q0 = scrW(PUD[0], 0.02, PUD[1]); const k = kAt(q0); octx.save(); octx.strokeStyle = 'rgba(220,240,240,.8)'; octx.lineWidth = 3; for (const t0 of [2.45, 2.92, 3.38, 3.84]) { if (t < t0) continue; for (let j = 0; j < 3; j++) { const p = (t - t0) * 1.6 - j * 0.18; if (p < 0 || p > 1) continue; octx.globalAlpha = 1 - p; octx.beginPath(); octx.ellipse(q0.x, q0.y, p * 0.65 * k, p * 0.2 * k, 0, 0, 7); octx.stroke(); } } octx.restore(); }
  if (kind === 'leaves') { const [, x, y, z, t0, n = 22] = f; const tt = t - t0; if (tt < 0 || tt > 2.2) return; octx.save(); for (let i = 0; i < n; i++) { const vx = (rnd(i) - 0.5) * 3, vy = 1 + rnd(i + 3) * 3, vz = (rnd(i + 6) - 0.3) * 2; const q = scrW(x + vx * tt, y + vy * tt - 2.5 * tt * tt, z + vz * tt); const k = kAt(q); if (q.z > 1) continue;
    octx.save(); octx.translate(q.x, q.y); octx.rotate(tt * 6 + i); octx.globalAlpha = 1 - tt / 2.2; octx.fillStyle = ['#4a8a2a', '#6aaa3a', '#2a5a1a', '#8ab84a'][i % 4]; octx.beginPath(); octx.ellipse(0, 0, 0.07 * k, 0.03 * k, 0, 0, 7); octx.fill(); octx.restore(); } octx.restore(); }
  if (kind === 'fall') { octx.save(); for (let i = 0; i < 30; i++) { const p = (t * (0.18 + 0.08 * rnd(i)) + rnd(i + 1)) % 1; const q = scrW(f[1] + (rnd(i + 2) - 0.5) * 12 + Math.sin(t + i) * 0.4, 9 - p * 9, f[2] + (rnd(i + 3) - 0.5) * 8); if (q.z > 1) continue; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.rotate(t * 2 + i); octx.globalAlpha = 0.8; octx.fillStyle = ['#7a9a2a', '#a8842a', '#5a8a2a'][i % 3]; octx.beginPath(); octx.ellipse(0, 0, 0.06 * k, 0.025 * k, 0, 0, 7); octx.fill(); octx.restore(); } octx.restore(); }
  if (kind === 'dust') { const [, x, y, z, t0, s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 1.2) return; octx.save(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; const q = scrW(x + Math.cos(a) * (0.4 + tt * 1.6) * s, y + 0.15 + tt * 0.5, z + Math.sin(a) * (0.4 + tt * 1.6) * s); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = 0.35 * (1 - tt / 1.2); octx.fillStyle = '#8a7258'; octx.beginPath(); octx.arc(q.x, q.y, (0.25 + tt * 0.5) * k * s, 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'splash') { const [, x, y, z, t0, s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 1.6) return; octx.save(); for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.28, v = (1 + rnd(i + 1) * 3) * s, vy = (3 + rnd(i + 2) * 5) * s; const yy = y + vy * tt - 9 * tt * tt; if (yy < y - 0.1) continue; const q = scrW(x + Math.cos(a) * v * tt * 0.6, yy, z + Math.sin(a) * v * tt * 0.6); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = 0.9 * (1 - tt / 1.6); octx.fillStyle = '#eef8ff'; octx.beginPath(); octx.arc(q.x, q.y, Math.max(2, (0.03 + 0.03 * rnd(i + 4)) * k), 0, 7); octx.fill(); }
    octx.strokeStyle = 'rgba(240,250,255,.8)'; octx.lineWidth = 3; for (let j = 0; j < 3; j++) { const p = tt * 0.9 - j * 0.15; if (p < 0 || p > 1) continue; const q = scrW(x, y + 0.02, z); const k = kAt(q); octx.globalAlpha = 1 - p; octx.beginPath(); octx.ellipse(q.x, q.y, (0.3 + 2.2 * p) * s * k, (0.1 + 0.6 * p) * s * k, 0, 0, 7); octx.stroke(); } octx.restore(); }
  if (kind === 'motes') { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const q = { x: (rnd(i) * W + Math.sin(t * 0.4 + i) * 40 + t * 8) % W, y: (rnd(i + 1) * H * 0.9 + Math.cos(t * 0.3 + i) * 30) }; octx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + i); octx.fillStyle = '#fff2c0'; octx.beginPath(); octx.arc(q.x, q.y, 2 + 2 * rnd(i + 2), 0, 7); octx.fill(); } octx.restore(); }
  if (kind === 'butterfly') { const [, x, y, z] = f; for (let i = 0; i < 3; i++) { const q = scrW(x + Math.sin(t * 0.8 + i * 2) * 1.5 + i, y + Math.sin(t * 1.3 + i) * 0.4 + i * 0.3, z + Math.cos(t * 0.6 + i) * 1); if (q.z > 1) continue; const k = kAt(q); const fl = Math.abs(Math.sin(t * 16 + i)); octx.save(); octx.translate(q.x, q.y); octx.fillStyle = '#2a8aff'; octx.shadowColor = '#4aa0ff'; octx.shadowBlur = 8; for (const s of [-1, 1]) { octx.beginPath(); octx.ellipse(s * 0.05 * k * fl, 0, 0.05 * k * fl + 1, 0.035 * k, s * 0.4, 0, 7); octx.fill(); } octx.fillStyle = '#111'; octx.fillRect(-1, -0.03 * k, 2, 0.06 * k); octx.restore(); } }
  if (kind === 'birds') { const t0 = f[1]; const tt = t - t0; if (tt < 0 || tt > 2.5) return; octx.save(); octx.strokeStyle = '#1a1a14'; octx.lineWidth = 4; for (let i = 0; i < 12; i++) { const x = W * (0.1 + 0.8 * rnd(i)) + (rnd(i + 2) - 0.3) * tt * 400, y = H * (0.45 + 0.1 * rnd(i + 1)) - tt * (300 + 250 * rnd(i + 3)); const fl = Math.sin(tt * 20 + i) * 12; const s = 14 + 8 * rnd(i + 4); octx.beginPath(); octx.moveTo(x - s, y - fl); octx.quadraticCurveTo(x - s * 0.4, y - 6, x, y); octx.quadraticCurveTo(x + s * 0.4, y - 6, x + s, y - fl); octx.stroke(); } octx.restore(); }
  if (kind === 'speed') { const a = f[1]; if (a <= 0) return; octx.save(); octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = rnd(i) * H, x = ((rnd(i + 1) * W - t * 2400 * (0.6 + rnd(i + 2))) % W + W) % W; octx.globalAlpha = a * (0.3 + 0.5 * rnd(i + 3)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 160 + 120 * rnd(i + 4), y); octx.stroke(); } octx.restore(); }
  if (kind === 'mist') { const [, x, y, z, a] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalAlpha = a; for (let i = 0; i < 8; i++) { const r = (1.5 + rnd(i) * 2 + 0.3 * Math.sin(t * 2 + i)) * k; const gx = q.x + (rnd(i + 1) - 0.5) * 3 * k, gy = q.y - rnd(i + 2) * 1.2 * k; const gr = octx.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(235,250,255,.35)'); gr.addColorStop(1, 'rgba(235,250,255,0)'); octx.fillStyle = gr; octx.fillRect(gx - r, gy - r, 2 * r, 2 * r); } octx.restore(); }
  if (kind === 'shadow') { const q = scrW(f[1], f[2], f[3]); }
}
function drawFx(t) { for (const f of fx) drawFx1(f, t); }

// ---------- UI ----------
function pill(label, y, col, alpha = 1, scale = 1, fs = 52) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '4px'; const w = octx.measureText(label).width + 80;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function rexMeter(t, y, a) { if (a <= 0) return; rex.root.updateMatrixWorld(true); const sn = snout(); hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const d = clamp(V3.x - sn.x + 0.4, 0, 20); const s = clamp(1 - d / 14); const col = s < 0.45 ? '#ffc83a' : '#ff2a3d'; const blink = s > 0.8 ? 0.55 + 0.45 * Math.sin(t * 22) : 1; const w = 420, x0 = W / 2 - w / 2 + 20;
  octx.save(); octx.globalAlpha = a; octx.fillStyle = 'rgba(0,0,0,.65)'; octx.strokeStyle = 'rgba(255,255,255,.5)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x0, y - 14, w, 28, 14); octx.fill(); octx.stroke();
  octx.globalAlpha = a * blink; octx.fillStyle = col; octx.shadowColor = col; octx.shadowBlur = 16; octx.beginPath(); octx.roundRect(x0 + 3, y - 11, Math.max(22, (w - 6) * s), 22, 11); octx.fill(); octx.restore();
  // footprint icon
  octx.save(); octx.globalAlpha = a; octx.translate(x0 - 44, y); octx.fillStyle = col; for (const [dx, dy, r] of [[0, 6, 10], [-12, -10, 5], [0, -14, 5], [12, -10, 5]]) { octx.beginPath(); octx.ellipse(dx, dy, r, r * 1.3, 0, 0, 7); octx.fill(); } octx.restore();
  text(`T-REX ${Math.round(d)} M`, x0 + w + 22, y + 1, 24, 900, col, 3, a, 'left', 'rgba(0,0,0,.9)'); }
function cap(s, a, y, col = '#fff', size = 48) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : 'rgba(0,0,0,.95)'); }

window.renderFrame = function (t) {
  T_ = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const cam = story(t);
  // water + light animation
  riverMat.map.offset.y = t * 0.35; fallMat.map.offset.y = t * 1.4; CE_CH.material.map.offset.x = -t * 0.5; FOAM.forEach((f, i) => { const s = 1 + 0.25 * Math.sin(t * 5 + i); f.scale.set(s, 0.35 * s, s); });
  rex.eyeM.emissiveIntensity = 2.2 + 1.5 * Math.max(0, Math.sin(t * 3));
  // ambient fx
  fx.push(['motes']); if (t > 2.3 && t < 4.6) fx.push(['ripple']); if (t > 3.0 && t < D1) fx.push(['fall', walkX(t) - 2, -1]); if (t > 2.8 && t < 5) fx.push(['birds', 3.05]);
  if (t < 2.4 || (t > 18.4 && t < 22.7)) fx.push(['butterfly', hero.root.position.x - 1.5, 1.6, -1.2]);
  if (t > 8.6) fx.push(['leaves', BUSHX + 0.3, 0.8, 1.8, 8.95, 30]);
  if (t > 14.9 && t < 16.6) fx.push(['splash', 57.7, RF + 0.13, -1.3, 14.95, 0.8]);
  if (t > 13.9 && t < 15.3) fx.push(['splash', 46, RF + 0.05, -0.2, 13.95, 1.1]);
  if (t > 35.9 && t < 37.7) fx.push(['splash', 151, POOL + 0.02, 0, TF[3], 1.4]);
  if (t > 25.5) fx.push(['mist', CE + 1.5, POOL + 0.8, -7.5, 0.8]);
  // rex footfalls -> dust + shake
  const R = rexState(t); const ph = tab(RPH, t), step = Math.floor(ph / Math.PI); const tStep = (() => { let a = t; for (let i = 0; i < 40; i++) { a -= 0.01; if (Math.floor(tab(RPH, a) / Math.PI) < step) break; } return a; })();
  if (R.P.run > 0.3 && t > D1) fx.push(['dust', R.x + 0.4, R.y, R.z + (step % 2 ? 0.7 : -0.7), tStep, 1]);
  const camDist = Math.hypot(cam.cp[0] - R.x, cam.cp[2] - R.z); const near = clamp(1 - camDist / 22);
  let shk = 0.07 * near * pulse(t, tStep, 0.12) * (R.P.run > 0.3 ? 1 : 0) + 0.05 * pulse(t, D1, 0.3) + 0.12 * pulse(t, D2, 0.4);
  for (const t0 of [2.45, 2.92, 3.38, 3.84]) shk += 0.03 * pulse(t, t0, 0.12); for (const [a, b] of [[4.2, 4.95], [20.1, 20.9], [30.3, 31.4], [36.2, 37.6]]) if (t > a && t < b) shk += 0.025;
  for (const t0 of [9.0, 11.3, 13.38, 16.85, 33.2]) shk += 0.06 * pulse(t, t0, 0.15);
  const kk = Math.floor(t * 60);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.42; composer.render(); HH = H; OFFY = 0; octx.drawImage(renderer.domElement, 0, 0, W, H);
  // speed lines in fast shots
  if ((t > D1 && t < 7.6) || (t > 18.4 && t < 22.7)) fx.push(['speed', 0.5]); if (t > 22.95 && t < 25.3) fx.push(['speed', 0.8]);
  // characters (clip the ones in water)
  const vis = ALL.filter(c => c.root.visible && c.alpha > 0.01); drawSticks(vis.filter(c => c.clipY === null), null, t);
  for (const c of vis.filter(c => c.clipY !== null)) { c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(V3); const e = scrW(V3.x, c.clipY, V3.z); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks([c], null, t); octx.restore(); }
  drawFx(t);
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  if (t > 27.5 && t < 32.78) { const bu = prog(t, 30.5, 32.78); overlay('#000', 0.12 * prog(t, 27.5, 29)); const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.45 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
  if (!CLEAN) { const tg = octx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 620);
    const hy = TT ? 230 : 160, cy = hy + 190; const n = survivors(t); const lastDrop = [8.95, 11.3, 13.38, 14.4].filter(x => x <= t).pop() || -9;
    if (t < D2) pill(`SURVIVORS: ${n}`, hy, n <= 1 ? RED : null, prog(t, 0.05, 0.3), 1 + 0.18 * pulse(t, lastDrop, 0.3) + 0.12 * pulse(t, D1, 0.3), 46);
    else pill('1 SURVIVED', hy, RED, prog(t, 36.0, 36.3), lerp(1.35, 1, easeOut(prog(t, 36.0, 36.35))), 50);
    rexMeter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)));
    cap('5 WENT INTO THE JUNGLE.', win(t, 0.3, 2.35), cy + 40);
    cap('THEN THE GROUND SHOOK.', win(t, 2.45, 4.1), cy + 40);
    cap('RUN.', win(t, 5.05, 6.9), cy + 50, RED, 96);
    cap('ONE HID.', win(t, 7.7, 9.5), cy + 50); cap('ONE LOOKED BACK.', win(t, 10.2, 12.1), cy + 50); cap('ONE FROZE.', win(t, 12.25, 13.6), cy + 50);
    cap('GRAB THE VINE.', win(t, 13.7, 15.0), cy + 50, '#fff', 48); cap('ONE LET GO.', win(t, 15.1, 16.4), cy + 50); cap("DON'T LOOK DOWN.", win(t, 16.5, 18.3), cy + 50, RED, 50);
    cap('KEEP MOVING.', win(t, 18.6, 20.0), cy + 50); cap('OVER IT.', win(t, 19.6, 20.6, 0.1) * 0, cy + 50); cap('UNDER IT.', win(t, 21.0, 22.2), cy + 50); cap('DOWN IT.', win(t, 23.0, 25.0), cy + 50);
    cap('DEAD END.', win(t, 27.6, 29.9), cy + 50, '#fff', 60); cap('NOWHERE TO RUN.', win(t, 30.05, 31.35), cy + 50, '#fff', 50); cap('ONE LAST VINE.', win(t, 31.45, 32.75), cy + 50, RED, 54);
    cap('EVERYONE STOPPED.', win(t, 37.6, 39.5), cy + 50, '#fff', 48); cap("HE DIDN'T.", win(t, 38.2, 39.5), cy + 120, RED, 64); }
  overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.5 * pulse(t, TF[3], 0.2));
  overlay('#000', Math.max(prog(t, 39.2, 40), t < 0.08 ? 1 - t / 0.08 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
