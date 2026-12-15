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
const DARK = '#0a0c10';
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
    const legS = (sd, col) => { add(limbPoly(P['p' + sd], P['k' + sd], (0.13 + 0.075 * b + 0.04 * fat) * k, (0.1 + 0.03 * b) * k, 0.05 * b * k, 0.35, 0.4), col); add(limbPoly(P['k' + sd], P['f' + sd], (0.1 + 0.035 * b) * k, (0.078 + 0.012 * b) * k, 0.045 * b * k, 0.28, -0.5), col); };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], (0.1 + 0.07 * b + 0.02 * fat) * k, (0.082 + 0.028 * b) * k, 0.075 * b * k, 0.5, 0.7), col); add(limbPoly(P['e' + sd], P['h' + sd], (0.088 + 0.05 * b) * k, (0.066 + 0.014 * b) * k, 0.035 * b * k, 0.22), col);
      const hd = P['h' + sd], el = P['e' + sd], dx = hd.x - el.x, dy = hd.y - el.y, L = Math.hypot(dx, dy) || 1; circ({ x: hd.x + dx / L * 0.02 * k, y: hd.y + dy / L * 0.02 * k }, (0.04 + 0.01 * b) * k, col); };
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2;
      // half-width profile from neck (0) to pelvis (1): neck, traps, round delts, chest/lats, waist, hips
      const wSh = Math.max((0.1 + 0.06 * b) * k, sep + (0.045 + 0.05 * b) * k);
      const prof = [[0, (0.052 + 0.03 * b) * k], [0.05, (0.07 + 0.07 * b) * k], [0.13, wSh * 0.93], [0.2, wSh], [0.3, wSh * 0.96], [0.42, wSh * (0.86 - 0.04 * b)], [0.62, Math.max((0.082 + 0.035 * b + 0.05 * fat) * k, wSh * 0.6)], [0.8, Math.max((0.085 + 0.035 * b + 0.06 * fat) * k, wSh * 0.6)], [1, Math.max((0.09 + 0.03 * b + 0.03 * fat) * k, wSh * 0.62)]];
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
      if (b > 0.2) {
        const pw = wSh * 0.72;
        ln(at(0.2, 0), at(0.33, 0), at(0.4, 0));                                    // sternum
        ln(at(0.4, 0), at(0.45, pw * 0.55), at(0.33, pw)); ln(at(0.4, 0), at(0.45, -pw * 0.55), at(0.33, -pw));   // pec undersides
        ln(at(0.17, wSh * 0.62), at(0.24, wSh * 0.78), at(0.31, wSh * 0.74), 0.009); ln(at(0.17, -wSh * 0.62), at(0.24, -wSh * 0.78), at(0.31, -wSh * 0.74), 0.009);  // delt/pec split
      }
      if (b > 0.35) {
        ln(at(0.48, 0), at(0.66, 0), at(0.86, 0), 0.009);                             // linea alba
        for (const tt of [0.55, 0.65, 0.75]) { const aw = wAt(tt) * 0.42; ln(at(tt, -aw), at(tt + 0.015, 0), at(tt, aw), 0.008); }
        const vw = wAt(0.8) * 0.75; ln(at(0.8, vw), at(0.9, vw * 0.55), at(0.98, vw * 0.2), 0.009); ln(at(0.8, -vw), at(0.9, -vw * 0.55), at(0.98, -vw * 0.2), 0.009);   // V-lines
      } else if (b > 0.05) shapes.push({ line: [at(0.3, -wSh * 0.5), at(0.34, 0), at(0.3, wSh * 0.5)], w: 0.012 * k });
    };
    legS(far, shade); armS(far, shade); torso(base); legS(near, base); armS(near, base);
    const rHead = 0.165 * k;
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
const KICK = { lean: -0.35, head: 0.1, py: 0, L: [1.5, -0.05, 0.15], R: [-0.2, -1.4, 0.15], aL: [0.6, 1.2, 0.3, 0], aR: [-0.4, 1.2, 0.3, 0] };
// ================= AWAKENING — four fighters vs DOUBT, 30 s =================
const D1 = 5, D2 = 23, TS0 = 23.15, TS1 = 25.3;   // time stop window
// ---------- poses ----------
const FIGHT = { lean: 0.15, head: 0.05, py: -0.06, L: [0.35, -0.5, 0.15], R: [-0.25, -0.3, 0.15], aL: [1.2, 0.2, 2.2, 0], aR: [0.9, 0.25, 2.4, 0] };
const PUNCH_R = { ...FIGHT, lean: 0.32, aR: [1.55, 0.08, 0.05, 0], aL: [0.9, 0.25, 2.4, 0] };
const PUNCH_L = { ...FIGHT, lean: 0.32, aL: [1.55, 0.08, 0.05, 0], aR: [0.9, 0.25, 2.4, 0] };
const KNEEL = { lean: 0.35, head: 0.35, py: -0.3, L: [1.5, -2.2, 0.12], R: [0.2, -1.9, 0.12], aL: [0.2, 0.3, 0.3, 0], aR: [0.4, 0.3, 0.5, 0] };
const SITF = { ...SIT, lean: -0.2, head: 0.3, L: [1.3, -0.4, 0.2], R: [1.2, -0.6, 0.25], aL: [-0.6, 0.3, 0.2, 0], aR: [-0.6, 0.3, 0.2, 0] };
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const FLYP = { lean: -0.6, head: 0.4, L: [-0.4, -0.3, 0.3], R: [0.5, -0.9, 0.3], aL: [-0.5, 1.6, 0.4, 0], aR: [0.4, 1.9, 0.6, 0] };
const OVER = { ...FIGHT, lean: -0.15, head: -0.1, aR: [0.6, 0.2, 0.2, 0] };   // boss fist raised high (arm up via a[0] > pi/2 handled below)
const RAISE = { lean: -0.12, head: 0.15, py: -0.05, L: [0.3, -0.4, 0.15], R: [-0.2, -0.3, 0.15], aR: [0.9, 0.25, 2.2, 0], aL: [2.75, 0.25, -0.5, 0] };
const STOMP = { lean: 0.1, head: 0.2, L: [1.4, -1.2, 0.15], R: [0, 0, 0.15], aL: [0.6, 0.5, 0.6, 0], aR: [0.6, 0.5, 0.6, 0] };
const UPPER = { ...FIGHT, lean: -0.1, head: -0.2, aR: [2.6, 0.1, 0.3, 0] };
const STANDTALL = { ...STAND, head: -0.05, aL: [0.15, 0.2, 0.5, 0], aR: [0.15, 0.2, 0.5, 0] };

// ---------- rooftop at night ----------
const hemi = new THREE.HemisphereLight(0x6070b0, 0x151018, 0.5); scene.add(hemi);
const moon = new THREE.DirectionalLight(0x9fb0ff, 0.9); moon.position.set(-4, 9, 5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); scene.add(moon, moon.target);
Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
const roofTex = noiseTex('#4a4b55', 20000, 0.25); roofTex.repeat.set(4, 2);
const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.6, 13), std(0xffffff, 0.35, 0.1, { map: roofTex })); roof.position.set(0.6, -0.3, 3.4); roof.receiveShadow = true; scene.add(roof);
box(7.2, 0.25, 0.15, std(0x3a3b42, 0.6), 0.4, 0.12, -3.0, scene);
const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 14), std(0x4a4038, 0.7)); tank.position.set(2.6, 1.6, -2.4); scene.add(tank); for (const x of [2.2, 3.0]) box(0.08, 1.0, 0.08, std(0x222222, 0.5, 0.6), x, 0.5, -2.4, scene);
box(0.05, 2.6, 0.05, std(0x333333, 0.5, 0.6), -2.4, 1.3, -2.6, scene); const blink = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), std(0xff2030, 0.4, 0, { emissive: 0xff2030, emissiveIntensity: 3 })); blink.position.set(-2.4, 2.65, -2.6); scene.add(blink);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#07080c'; g.fillRect(0, 0, w, h); for (let y = 10; y < h - 10; y += 26) for (let x = 10; x < w - 10; x += 26) if (Math.random() < 0.38) { g.fillStyle = Math.random() < 0.7 ? '#ffd690' : '#9fc4ff'; g.fillRect(x, y, 14, 16); } });
const bldM = std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.7 });
for (let i = 0; i < 16; i++) { const h = 8 + rnd(i + 3) * 18, w = 2 + rnd(i) * 3; const b = box(w, h, w, bldM, -16 + i * 2.3 + rnd(i + 9), h / 2 - 12, -12 - rnd(i + 5) * 14, scene); b.castShadow = false; }
const NEON = [[-1.6, 2.4, -3.6, 0xff2a3d], [1.4, 3.0, -4.2, 0x2a9bff], [3.4, 2.0, -3.4, 0xb46bff]];
for (const [x, y, z, c] of NEON) { box(1.4, 0.35, 0.06, std(c, 0.4, 0, { emissive: c, emissiveIntensity: 2.5 }), x, y, z, scene); const l = new THREE.PointLight(c, 6, 6, 1.5); l.position.set(x, y, z + 0.6); scene.add(l); }
const rimR = new THREE.PointLight(0xff2a3d, 0, 6, 1.4); scene.add(rimR);
scene.background = new THREE.Color(0x07070d); scene.fog.color.setHex(0x0c0c18); scene.fog.density = 0.03;

// ---------- characters ----------
const FIGHTERS = [
  { name: 'EGO', col: '#b46bff', glow: 'rgba(180,110,255,0.7)', x0: -0.3 },
  { name: 'DISCIPLINE', col: '#35d07f', glow: 'rgba(60,210,130,0.7)', x0: -0.95 },
  { name: 'MOTIVATION', col: '#3aa8ff', glow: 'rgba(70,170,255,0.7)', x0: -1.6 },
  { name: 'ADRENALINE', col: '#ff2a3d', glow: 'rgba(255,55,70,0.7)', x0: -2.25, hero: true },
];
const [EGO, DIS, MOT, HERO] = FIGHTERS;
FIGHTERS.forEach(F => { F.ch = makeChar(!!F.hero); F.ch.glowCol = F.glow; F.ch.glowK = 0.5; setBulk(F.ch, 0.12); F.ch.gloves = true; F.ch.gloveCol = F.col; });
const boss = makeChar(false); boss.root.scale.setScalar(1.7); boss.sz = 1.7; setBulk(boss, 0.8); boss.bodyCol = '#1c1e27'; boss.shadeCol = '#14151c'; boss.olCol = '#000'; boss.glowCol = 'rgba(255,30,50,0.55)'; boss.glowK = 0.5; boss.eyes = '#ff2030'; boss.eyeDir = -1;
const stand = makeChar(true); stand.root.scale.setScalar(1.45); stand.sz = 1.45; setBulk(stand, 0.3); stand.bodyCol = 'rgba(255,60,75,0.72)'; stand.shadeCol = 'rgba(200,30,45,0.72)'; stand.olCol = 'rgba(255,190,195,0.95)'; stand.glowCol = 'rgba(255,40,60,1)'; stand.glowK = 1.2; stand.eyes = '#ffffff'; stand.chest = null;
const BOSS_X = 0.95;
const fz = t => t < TS0 ? t : t < TS1 ? TS0 : t - (TS1 - TS0);    // frozen clock for everything except the hero + stand
const walk = (t, a, b, x0, x1) => lerp(x0, x1, ease(prog(t, a, b)));
let shards = 0, bossHP = 100;
function place(t) {
  const tf = fz(t);
  for (const F of FIGHTERS) { const ch = F.ch; ch.root.visible = true; ch.root.quaternion.identity(); ch.grey = 0; ch.tag = F.name; ch.tagCol = F.col; ch.tagA = 1; ch.tagLift = tf < 18.8 ? ({ EGO: 0.28, DISCIPLINE: 0.56, MOTIVATION: 0.28, ADRENALINE: 0 })[F.name] : 0; F.say = null; }
  const run = x0 => walk(tf, 0, 1.6, x0 - 2.2, x0);
  const idle = (F, x) => { applyPose(F.ch, breathe(FIGHT, tf + F.x0, 1)); standAt(F.ch, [x, 0, 0.1 * F.x0], [1, 0, 0]); };
  // --- EGO ---
  { const F = EGO, ch = F.ch; let x = run(F.x0);
    if (tf < 1.6) { applyPose(ch, gaitPose(tf * 9, true)); standAt(ch, [x, 0, 0], [1, 0, 0]); }
    else if (tf < 5.0) idle(F, x);
    else if (tf < 6.7) { x = walk(tf, 5.0, 5.6, F.x0, 0.0); applyPose(ch, tf < 5.6 ? gaitPose(tf * 8, false) : breathe(mixPose(FIGHT, FLEX, ease(prog(tf, 5.6, 6.0))), tf)); standAt(ch, [x, 0, 0], [tf < 5.6 ? 1 : 0.2, 0, tf < 5.6 ? 0 : 1]); if (tf > 5.9) F.say = ['WATCH THIS.', '#e3c6ff', prog(tf, 5.9, 6.05)]; }
    else if (tf < 7.5) { const u = prog(tf, 6.7, 7.5); applyPose(ch, mixPose(FIGHT, KICK, ease(prog(tf, 6.7, 7.0)))); standAt(ch, [lerp(0.0, 0.42, ease(u)), 0.85 * Math.sin(u * Math.PI * 0.85), 0], [1, 0, 0]); ch.root.rotateZ(-0.25 * ease(prog(tf, 6.8, 7.3))); }
    else if (tf < 8.2) { const u = prog(tf, 7.5, 7.9); applyPose(ch, u < 1 ? FLYP : breathe({ ...FIGHT, head: 0.3, lean: 0.4 }, tf * 2)); standAt(ch, [lerp(0.42, -0.05, easeOut(u)), 0.4 * (1 - u) * (1 - u), 0], [1, 0, 0]); if (tf > 7.6) F.say = ['...HUH?', '#e3c6ff', prog(tf, 7.6, 7.7)]; }
    else { const u = prog(tf, 8.2, 9.3); applyPose(ch, FLYP); standAt(ch, [0.05 - 4.6 * u, 1.3 * Math.sin(u * Math.PI * 0.8) - 3 * u * u, 0], [1, 0, 0]); ch.root.rotateZ(u * 4); ch.grey = clamp((tf - 8.3) / 0.3); if (u >= 1) ch.root.visible = false; } }
  // --- LAZINESS ---
  { const F = DIS, ch = F.ch; let x = run(F.x0); ch.remote = false;
    const REMOTE = { ...FIGHT, lean: 0.05, head: -0.05, aR: [1.1, 0.15, 0.95, 0], aL: [0.4, 0.25, 0.6, 0] };
    if (tf < 1.6) { applyPose(ch, gaitPose(tf * 9 + 1, true)); standAt(ch, [x, 0, -0.08], [1, 0, 0]); }
    else if (tf < 9.2) idle(F, x);
    else if (tf < 12.0) { x = walk(tf, 9.2, 9.6, F.x0, -0.45); applyPose(ch, tf < 9.6 ? gaitPose(tf * 7, false) : { ...REMOTE, head: tf > 10.6 && tf < 11.6 ? -0.35 : -0.05, aR: tf > 10.25 && tf < 10.4 ? [1.15, 0.15, 0.75, 0] : REMOTE.aR }); standAt(ch, [x, 0, -0.08], [1, 0, 0]);
      ch.remote = tf > 9.6; if (tf > 9.7 && tf < 10.7) F.say = ['PLAN B.', '#9af0c4', prog(tf, 9.7, 9.85)]; }
    else if (tf < 13.3) { ch.remote = tf < 12.4; applyPose(ch, breathe({ ...FIGHT, lean: -0.1, head: -0.1 }, tf)); standAt(ch, [-0.45, 0, -0.08], [1, 0, 0]); if (tf > 12.1 && tf < 13.2) F.say = ['...WHAT?!', '#9af0c4', prog(tf, 12.1, 12.25)]; }
    else { applyPose(ch, { ...SITF, lean: -1.4, head: 0.2 }); standAt(ch, [-0.4, -0.4, -0.08], [1, 0, 0.3]); ch.grey = clamp((tf - 13.35) / 0.3); } }
  // --- MOTIVATION ---
  { const F = MOT, ch = F.ch; let x = run(F.x0);
    if (tf < 1.6) { applyPose(ch, gaitPose(tf * 9 + 2, true)); standAt(ch, [x, 0, -0.15], [1, 0, 0]); }
    else if (tf < 13.8) idle(F, x);
    else if (tf < 16.5) { x = walk(tf, 13.8, 14.2, F.x0, 0.05); const c = (tf * 7) % 2 < 1; applyPose(ch, tf < 14.2 ? gaitPose(tf * 10, true) : (c ? PUNCH_R : PUNCH_L)); standAt(ch, [x, 0, -0.15], [1, 0, 0]); if (tf > 14.3 && tf < 16.3) F.say = ['AAAAAAH!!', '#bfe2ff', prog(tf, 14.3, 14.4)]; }
    else if (tf < 18.0) { applyPose(ch, mixPose(FIGHT, BENT(tf), ease(prog(tf, 16.5, 16.9)))); standAt(ch, [0.05, 0, -0.15], [1, 0, 0]); if (tf > 16.9 && tf < 17.9) F.say = ["I'M... DONE...", '#bfe2ff', prog(tf, 16.9, 17.1)]; }
    else { const u = prog(tf, 18.0, 19.3); applyPose(ch, FLYP); standAt(ch, [0.05 - 3.6 * u, 3.2 * Math.sin(u * Math.PI) - 1.5 * u * u, -0.15], [1, 0, 0]); ch.root.rotateZ(u * 5); ch.grey = clamp((tf - 18.1) / 0.3); if (u >= 1) ch.root.visible = false; } }
  // --- HERO (real time) ---
  { const F = HERO, ch = F.ch; let x = walk(t, 0, 1.6, F.x0 - 2.2, F.x0);
    if (t < 1.6) { applyPose(ch, gaitPose(t * 9 + 3, true)); standAt(ch, [x, 0, 0.12], [1, 0, 0]); }
    else if (t < 18.8) idle(F, x);
    else if (t < 19.5) { x = walk(t, 18.8, 19.2, F.x0, -0.1); applyPose(ch, t < 19.2 ? gaitPose(t * 10, true) : PUNCH_R); standAt(ch, [x, 0, 0.12], [1, 0, 0]); }
    else if (t < D2 + 0.25) { const u = prog(t, 19.5, 19.8); x = lerp(-0.1, -0.85, easeOut(u)); applyPose(ch, u < 1 ? mixPose(FLYP, KNEEL, u) : { ...KNEEL, head: 0.35 + 0.05 * Math.sin(t * 6) }); standAt(ch, [x, 0, 0.12], [1, 0, 0]); }
    else if (t < 23.9) { applyPose(ch, mixPose(KNEEL, FIGHT, ease(prog(t, 23.3, 23.9)))); standAt(ch, [-0.85, 0, 0.12], [1, 0, 0]); }
    else if (t < 25.6) { applyPose(ch, breathe(FIGHT, t)); standAt(ch, [-0.85, 0, 0.12], [1, 0, 0]); }
    else { applyPose(ch, breathe(mixPose(FIGHT, STANDTALL, ease(prog(t, 25.6, 26.1))), t)); standAt(ch, [-0.85, 0, 0.12], [lerp(1, 0.35, ease(prog(t, 25.9, 26.4))), 0, lerp(0, 0.9, ease(prog(t, 25.9, 26.4)))]); }
    ch.glowK = t >= D2 ? 1.0 : 0.5;
    if (t > 20.2 && t < 22.7) F.say = ['...', '#ffb0b8', prog(t, 20.2, 20.4)]; if (t > 23.35 && t < 24.0) F.say = ['MY TIME!', '#ffd0d4', prog(t, 23.35, 23.45)]; }
  // --- BOSS (frozen clock) ---
  { let p = breathe({ ...FIGHT, lean: 0.05 }, tf * 0.7, 1.5), bx = BOSS_X;
    const hit = (a, b, P) => { if (tf > a && tf < b) { const u = prog(tf, a, b); p = mixPose(p, P, Math.sin(u * Math.PI)); } };
    hit(7.3, 7.9, { ...FIGHT, aL: [1.4, 0.15, 0.6, 0] }); hit(7.85, 8.6, PUNCH_R); hit(12.8, 13.7, STOMP); if (tf > 11.6 && tf < 12.2) { const u = prog(tf, 11.6, 12.2); p = { ...p, lean: p.lean - 0.25 * Math.sin(u * Math.PI) }; } hit(17.7, 18.5, UPPER); hit(19.2, 19.9, PUNCH_R);
    if (tf > 14.2 && tf < 16.5) { bx += 0.06 * Math.sin(tf * 22); p = { ...p, lean: p.lean - 0.12 }; }
    if (tf > 20.2) { bx = walk(tf, 20.2, 21.2, BOSS_X, 0.25); if (tf < 21.2) p = gaitPose(tf * 5, false); else p = mixPose(FIGHT, RAISE, ease(prog(tf, 21.3, 21.9))); if (tf > 21.9) p = { ...p, lean: p.lean + 0.02 * Math.sin(tf * 30) }; }
    if (tf > 22.75 && t < TS0) p = mixPose(RAISE, PUNCH_R, ease(prog(t, 22.75, TS0)) * 0.6);
    applyPose(boss, p); standAt(boss, [bx, 0, -0.2], [-1, 0, 0]); boss.root.visible = t < TS1 + 0.05; boss.tag = null;
    bossHP = t < 7.45 ? 100 : t < 11.6 ? 99 : t < 14.2 ? 95 : t < 16.5 ? lerp(95, 89, prog(t, 14.2, 16.5)) : t < 24.0 ? 89 : lerp(89, 0, prog(t, 24.0, 25.2)); }
  // --- STAND ---
  { const a = ease(prog(t, 23.0, 23.5)) * (1 - ease(prog(t, 27.6, 28.6))); stand.root.visible = a > 0.01; stand.alpha = a * 0.9;
    let p = breathe({ ...FIGHT, head: -0.05 }, t, 1);
    if (t > 24.0 && t < 25.25) { const c = Math.floor(t * 18) % 2; p = c ? PUNCH_R : PUNCH_L; }
    applyPose(stand, p); const rise = ease(prog(t, 23.0, 23.6)); standAt(stand, [-1.15 + 0.55 * prog(t, 23.9, 24.1), 0.15 + 0.4 * rise + 0.05 * Math.sin(t * 3), -0.45], [1, 0, 0]); }
  HERO.ch.tag = 'ADRENALINE'; if (t >= D2) HERO.ch.tagA = 1 - prog(t, D2, D2 + 0.3);
  for (const F of [EGO, DIS, MOT]) if (F.ch.grey > 0.5) F.ch.tagA = 0.5;
}

// ---------- 2D fx ----------
function rain(t) { const tr = fz(t); const frozen = t > TS0 && t < TS1; octx.save(); octx.strokeStyle = frozen ? 'rgba(220,230,255,.55)' : 'rgba(170,190,255,.22)'; octx.lineWidth = 2;
  for (let i = 0; i < 90; i++) { const x = (rnd(i) * W * 1.2 + tr * 80) % (W * 1.1), y = (rnd(i + 50) * H + tr * 1900 * (0.7 + rnd(i + 9) * 0.6)) % (H + 200) - 100; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 6, y + (frozen ? 26 : 60)); octx.stroke(); } octx.restore(); }
function impact(t, t0, who, col = '#fff') { const d = t - t0; if (d < 0 || d > 0.35) return; const q = scr(who.neck, 0, -0.1, 0); const k = kAt(q); octx.save(); octx.globalAlpha = 1 - d / 0.35; octx.strokeStyle = col; octx.lineWidth = 6; octx.shadowColor = col; octx.shadowBlur = 20;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t0; const r0 = 0.15 * k, r1 = (0.35 + 0.6 * d) * k; octx.beginPath(); octx.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0); octx.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); octx.stroke(); } octx.restore(); }
function barrage(t) { if (t < 24.0 || t > 25.25) return; const b = scr(boss.neck, 0, -0.2, 0); const k = kAt(b); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const ph = (t * 9 + rnd(i)) % 1; const x = b.x - (0.9 - ph * 0.9) * k * 1.3 + (rnd(i + 3) - 0.5) * 0.2 * k, y = b.y + (rnd(i + 7) - 0.5) * 1.3 * k; octx.globalAlpha = 0.65 * Math.sin(ph * Math.PI);
    octx.fillStyle = '#ff4050'; octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 25; octx.beginPath(); octx.ellipse(x, y, 0.16 * k, 0.1 * k, 0, 0, 7); octx.fill(); octx.fillStyle = '#ffd0d4'; octx.beginPath(); octx.ellipse(x + 0.04 * k, y, 0.08 * k, 0.05 * k, 0, 0, 7); octx.fill(); }
  octx.restore(); }
function shatter(t) { const d = t - TS1; if (d < 0 || d > 1.6) return; const q = scrW(0.3, 1.6, -0.2); const k = kAt(q); octx.save();
  for (let i = 0; i < 46; i++) { const a = (rnd(i) - 0.35) * 2.2, v = (1.5 + rnd(i + 4) * 3.5); const x = q.x + Math.cos(a) * v * d * k + (rnd(i + 8) - 0.5) * 0.8 * k, y = q.y + (rnd(i + 9) - 0.5) * 1.8 * k - Math.sin(a) * v * d * k + 2 * d * d * k * 0.5;
    octx.globalAlpha = 1 - d / 1.6; octx.fillStyle = i % 5 ? '#16171e' : '#ff2030'; octx.save(); octx.translate(x, y); octx.rotate(d * 8 + i); const s = (0.06 + 0.12 * rnd(i + 2)) * k; octx.beginPath(); octx.moveTo(-s, -s * 0.6); octx.lineTo(s, -s * 0.2); octx.lineTo(-s * 0.2, s); octx.closePath(); octx.fill(); octx.restore(); }
  octx.restore(); }
function wave(t) { const d = t - D2; if (d < 0 || d > 0.9) return; const q = scr(HERO.ch.pelvis, 0, 0.3, 0); octx.save(); octx.globalAlpha = 1 - d / 0.9; octx.strokeStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 40; octx.lineWidth = 30 * (1 - d / 0.9) + 4;
  octx.beginPath(); octx.arc(q.x, q.y, d * 2600, 0, 7); octx.stroke(); octx.restore(); }
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function drawSay(F) { if (!F.say || F.say[2] <= 0 || CLEAN || !F.ch.root.visible) return; const q = scr(F.ch.neck, 0, 0.2, 0); const k = kAt(q);
  text(F.say[0], clamp(q.x - 0.2 * k, 30, W - 470), clamp(q.y - 0.75 * k, 420, H - 300), 40, 900, F.say[1], 3, F.say[2], 'left', 'rgba(0,0,0,.95)'); }
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.8)')); octx.restore(); }
function stamp(t, t0, label) { const d = t - t0; if (d < 0 || d > 1.6) return; const a = prog(d, 0, 0.1) * (1 - prog(d, 1.3, 1.6)), s = lerp(1.8, 1, easeOut(prog(d, 0, 0.2)));
  octx.save(); octx.globalAlpha = a; octx.translate(W / 2, 1120); octx.rotate(-0.12); octx.scale(s, s); octx.strokeStyle = RED; octx.lineWidth = 8; const w = 620; octx.beginPath(); octx.roundRect(-w / 2, -60, w, 120, 14); octx.stroke();
  octx.font = `900 64px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(label, 3, 4); octx.restore(); }
function hpBar(t, y) { const w = 560, x = W / 2 - w / 2; octx.save(); octx.globalAlpha = prog(t, 0.3, 0.6); octx.fillStyle = 'rgba(6,6,8,.85)'; octx.beginPath(); octx.roundRect(x - 6, y - 6, w + 12, 30, 15); octx.fill();
  octx.fillStyle = '#2a0a0e'; octx.fillRect(x, y, w, 18); octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 14; octx.fillRect(x, y, w * bossHP / 100, 18); octx.restore();
  text(`${Math.round(bossHP)}%`, x + w + 50, y + 9, 26, 800, '#fff', 1, prog(t, 0.3, 0.6)); }

function drawRemote(t) { const ch = DIS.ch; if (!ch.remote || !ch.root.visible) return; const q = scr(ch.arms.R.hand); const k = kAt(q); const w = 0.09 * k, h = 0.15 * k;
  octx.save(); octx.translate(q.x, q.y); octx.rotate(-0.3); octx.fillStyle = '#15161c'; octx.strokeStyle = '#000'; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(-w / 2, -h, w, h * 1.15, 6); octx.fill(); octx.stroke();
  const on = t > 10.25 && t < 10.6; octx.fillStyle = on ? '#ff3040' : '#7a1018'; if (on) { octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 30; } octx.beginPath(); octx.arc(0, -h * 0.65, w * 0.3, 0, 7); octx.fill();
  octx.shadowBlur = 0; octx.fillStyle = '#35d07f'; octx.fillRect(-w * 0.3, -h * 0.25, w * 0.6, h * 0.12); octx.fillStyle = '#ccc'; octx.fillRect(-2, -h * 1.45, 4, h * 0.45); octx.restore();
  if (on) { const d = t - 10.25; octx.save(); octx.globalAlpha = 1 - d / 0.35; octx.strokeStyle = '#ff3040'; octx.lineWidth = 3; for (let r = 0; r < 3; r++) { octx.beginPath(); octx.arc(q.x, q.y - h * 1.5, (0.1 + r * 0.08 + d * 0.5) * k, -2.4, -0.7); octx.stroke(); } octx.restore(); } }
const BOMB0 = [-1.9, 2.0, 0.3], BOMB1 = [0.85, 1.85, -0.2];
function bombPos(u) { return [lerp(BOMB0[0], BOMB1[0], u), lerp(BOMB0[1], BOMB1[1], u) + 0.45 * Math.sin(u * Math.PI), lerp(BOMB0[2], BOMB1[2], u)]; }
function drawBomb(t) { if (t < 10.5 || t > 11.6) return; const u = prog(t, 10.5, 11.6);
  octx.save(); for (let i = 8; i >= 1; i--) { const b = bombPos(Math.max(0, u - i * 0.025)); const q = scrW(...b); const k = kAt(q); octx.globalAlpha = 0.25 * (1 - i / 9); octx.fillStyle = '#9a9aa8'; octx.beginPath(); octx.arc(q.x, q.y, (0.08 + i * 0.015) * k, 0, 7); octx.fill(); } octx.restore();
  const q = scrW(...bombPos(u)); const k = kAt(q); const r = 0.16 * k; octx.save(); octx.translate(q.x, q.y); octx.rotate(t * 6);
  octx.fillStyle = '#121217'; octx.strokeStyle = '#ff5060'; octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 25; octx.lineWidth = 5; octx.beginPath(); octx.arc(0, 0, r, 0, 7); octx.fill(); octx.stroke(); octx.shadowBlur = 0; octx.fillStyle = 'rgba(255,255,255,.25)'; octx.beginPath(); octx.arc(-r * 0.35, -r * 0.35, r * 0.25, 0, 7); octx.fill();
  octx.fillStyle = '#333'; octx.fillRect(-r * 0.25, -r * 1.25, r * 0.5, r * 0.35); const bl = Math.floor(t * 10) % 2; octx.fillStyle = bl ? '#ff3040' : '#550008'; if (bl) { octx.shadowColor = '#ff2a3d'; octx.shadowBlur = 20; } octx.beginPath(); octx.arc(r * 0.45, r * 0.2, r * 0.16, 0, 7); octx.fill();
  octx.shadowColor = '#ffcc40'; octx.shadowBlur = 25; octx.fillStyle = '#fff2a0'; octx.beginPath(); octx.arc(0, -r * 1.45, r * (0.18 + 0.1 * Math.sin(t * 60)), 0, 7); octx.fill(); octx.restore();
  // target reticle on boss
  const b = scrW(...BOMB1); const kb = kAt(b); octx.save(); octx.globalAlpha = 0.8; octx.strokeStyle = '#ff3040'; octx.lineWidth = 4; octx.setLineDash([14, 10]); octx.translate(b.x, b.y); octx.rotate(t * 2); octx.beginPath(); octx.arc(0, 0, 0.35 * kb, 0, 7); octx.stroke(); octx.setLineDash([]); octx.restore(); }
function drawBoom(t) { const d = t - 11.6; if (d < 0 || d > 1.6) return; const q = scrW(...BOMB1); const k = kAt(q);
  octx.save();
  for (let i = 0; i < 12; i++) { const a = rnd(i + 70) * 7, rr = (0.15 + rnd(i + 80) * 0.35) * k * easeOut(clamp(d / 0.6)); const x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr * 0.8 - d * 0.35 * k; const R = (0.18 + 0.15 * rnd(i + 90)) * k * (0.7 + d * 0.8);
    const sa = clamp((d - 0.15) / 0.5) * (1 - clamp((d - 0.9) / 0.7)); const g = octx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(70,68,76,${0.75 * sa})`); g.addColorStop(1, 'rgba(40,40,46,0)'); octx.fillStyle = g; octx.beginPath(); octx.arc(x, y, R, 0, 7); octx.fill(); }
  octx.globalCompositeOperation = 'lighter'; const fa = 1 - clamp(d / 0.55);
  if (fa > 0) { for (let i = 0; i < 9; i++) { const a = rnd(i + 30) * 7, rr = rnd(i + 40) * 0.3 * k * easeOut(clamp(d / 0.3)); const x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr; const R = (0.2 + 0.25 * rnd(i + 50)) * k * (0.6 + d * 1.5);
    const g = octx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,245,200,${fa})`); g.addColorStop(0.35, `rgba(255,160,40,${0.8 * fa})`); g.addColorStop(1, 'rgba(255,40,20,0)'); octx.fillStyle = g; octx.beginPath(); octx.arc(x, y, R, 0, 7); octx.fill(); }
    octx.strokeStyle = `rgba(255,220,150,${fa})`; octx.lineWidth = 5; for (let i = 0; i < 14; i++) { const a = i / 14 * 7; const r0 = 0.3 * k, r1 = (0.4 + d * 2.2) * k; octx.beginPath(); octx.moveTo(q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0); octx.lineTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); octx.stroke(); } }
  octx.restore(); }
function camAt(t) {
  const K = [[0, [-0.65, 1.6, 10.6], [-0.65, 1.3]], [4.8, [-0.55, 1.5, 9.6], [-0.55, 1.3]], [5.0, [0.2, 1.3, 5.2], [0.3, 1.2]], [8.0, [0.0, 1.3, 5.6], [0.1, 1.2]], [8.15, [-1.0, 1.4, 7.6], [-0.9, 1.1]], [9.2, [-0.4, 1.4, 6.8], [-0.3, 1.1]],
    [9.25, [0.3, 1.1, 5.0], [0.3, 1.1]], [13.5, [0.1, 1.1, 5.4], [0.1, 1.0]], [13.8, [0.3, 1.3, 5.0], [0.35, 1.25]], [17.9, [0.2, 1.4, 5.2], [0.3, 1.3]], [18.05, [-0.6, 1.8, 7.6], [-0.6, 1.6]], [18.75, [-0.5, 1.5, 7.2], [-0.4, 1.3]],
    [18.8, [0.0, 1.2, 5.4], [0.0, 1.2]], [22.78, [0.0, 1.3, 5.8], [0.0, 1.65]], [D2, [-0.5, 1.2, 6.2], [-0.3, 1.5]], [24.0, [-0.3, 1.3, 6.8], [-0.1, 1.5]], [25.3, [-0.2, 1.3, 7.0], [0.0, 1.5]], [25.35, [-0.6, 1.3, 5.6], [-0.7, 1.3]], [27, [-0.75, 1.2, 4.6], [-0.8, 1.25]], [30, [-0.6, 1.5, 6.2], [-0.7, 1.4]]];
  let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const [t0, c0, l0] = K[i], [t1, c1, l1] = K[i + 1]; const u = ease(clamp((t - t0) / (t1 - t0)));
  const cut = t1 - t0 < 0.3; const f = cut ? (t >= t1 ? 1 : 0) : u;
  return { cp: [lerp(c0[0], c1[0], f), lerp(c0[1], c1[1], f), lerp(c0[2], c1[2], f)], look: [lerp(l0[0], l1[0], f), lerp(l0[1], l1[1], f), 0], fov: 46 }; }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const stop = t > TS0 && t < TS1;
  {
    place(t);
    rimR.position.set(-0.85, 1.4, 0.8); rimR.intensity = t >= D2 ? 10 + 6 * pulse(t, D2, 0.5) : 0; blink.material.emissiveIntensity = (Math.floor(fz(t) * 1.5) % 2) ? 3 : 0.2;
    const cam = camAt(t); const kk = Math.floor(t * 60); let shk = 0.05 * pulse(t, D1, 0.3) + 0.12 * pulse(t, D2, 0.4) + 0.15 * pulse(t, TS1, 0.4);
    shk += 0.3 * pulse(t, 11.6, 0.4); for (const h of [7.5, 8.2, 13.3, 18.0, 19.5]) shk += 0.12 * pulse(t, h, 0.25); if (t > 24 && t < 25.25) shk += 0.03;
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(cam.look[0], cam.look[1], 0);
    bloom.strength = 0.5; composer.render(); HH = H; OFFY = 0;
    const gq = stop ? Math.min(1, prog(t, TS0, TS0 + 0.15), 1 - prog(t, TS1 - 0.1, TS1)) : 0;
    octx.drawImage(renderer.domElement, 0, 0, W, H);
    if (gq > 0) { octx.save(); octx.globalAlpha = gq; octx.filter = 'grayscale(1) brightness(0.75) contrast(1.2)'; octx.drawImage(renderer.domElement, 0, 0, W, H); octx.restore(); octx.filter = 'none'; overlay('#200008', 0.25 * gq); }
    rain(t);
    const others = [boss, EGO.ch, DIS.ch, MOT.ch];
    if (gq > 0) { octx.save(); octx.filter = 'grayscale(1) brightness(0.8)'; drawSticks(others, null, t); octx.restore(); octx.filter = 'none'; } else drawSticks(others, null, t);
    drawSticks([stand], null, t); drawSticks([HERO.ch], null, t); drawRemote(t); drawBomb(t); drawBoom(t);
    barrage(t); shatter(t); wave(t);
    impact(t, 7.5, boss); impact(t, 8.2, EGO.ch); impact(t, 13.3, DIS.ch); impact(t, 18.0, MOT.ch); impact(t, 19.5, HERO.ch, RED); for (let k = 0; k < 8; k++) impact(t, 24.0 + k * 0.15, boss, '#ffb0b8'); impact(t, TS1, boss, RED);
    FIGHTERS.forEach(drawSay);
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) overlay('#000', 0.35 * bu);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      if (t < D2) { pill('BOSS: DOUBT', hy, true, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 420, 50); hpBar(t, hy + 70);
        const caps = [[0.4, 4.8, 'FOUR FIGHTERS. ONE BOSS.', '#fff'], [5.1, 6.4, 'EGO WENT FIRST.', '#d3a6ff'], [6.6, 8.6, 'EGO SHOWED OFF.', '#d3a6ff'], [9.0, 11.5, 'DISCIPLINE HAD A PLAN...', '#7fe6b0'], [11.8, 13.6, '...IT DIDN\'T WORK.', '#7fe6b0'],
          [13.8, 16.4, 'MOTIVATION WENT ALL IN...', '#8fcaff'], [16.6, 18.6, '...AND BURNED OUT.', '#8fcaff'], [18.8, 21.0, 'ONE LEFT.', '#fff'], [21.2, 22.75, 'HE HAD NOTHING LEFT...', RED]];
        for (const [a, b, s, c] of caps) text(s, W / 2, hy + 150, 40, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.9)');
        stamp(t, 8.75, 'EGO: DEFEATED'); stamp(t, 13.55, 'DISCIPLINE: OUT'); stamp(t, 18.35, 'MOTIVATION: OUT'); }
      else { pill('ADRENALINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440); if (t < TS1 + 0.15) hpBar(t, hy + 70);
        bigCaption([['MY TIME.', RED, 150]], 23.1, 23.95, t, 560);
        if (t > 24.0 && t < 25.35) { const n = Math.max(1, Math.round(99 * prog(t, 24.0, 25.2))); text(`${n}`, W / 2, 560, 170, 900, RED, 1, 1, 'center', 'rgba(255,42,61,.9)'); text('HIT COMBO', W / 2, 670, 34, 800, '#fff', 6, 1); }
        bigCaption([['K.O.', RED, 190]], 25.45, 27.2, t, 430); } }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.3) + 0.6 * pulse(t, TS1, 0.25)); overlay(RED, 0.3 * pulse(t, 19.5, 0.3)); overlay('#ffb060', 0.45 * pulse(t, 11.6, 0.3));
  }
  overlay('#000', prog(t, 29.2, 30));
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
