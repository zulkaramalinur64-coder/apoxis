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
// ================= EVERYONE WAITS FOR JANUARY 1st — 60 s =================
const D1 = 12, D2 = 44, NY = 31, SEG = 1.6;
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
const sbox = (w, h, d, m, x = 0, y = 0, z = 0) => box(w, h, d, m, x, y, z, scene);
const emis = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });

// ---------- poses ----------
const SIT_B = { lean: 0.02, head: 0.05, L: [1.5, -1.45, 0.14], R: [1.5, -1.45, 0.14], aL: [0.35, 0.15, 0.4, 0], aR: [0.35, 0.15, 0.4, 0] };
const SIT_EAT = { ...SIT_B, head: 0.2, aR: [0.75, 0.05, 2.0, 0], aL: [0.6, 0.1, 1.2, 0] };
const SIT_PHONE = { ...SIT_B, head: 0.42, aR: [0.6, 0.05, 1.9, 0], aL: [0.6, 0.05, 1.9, 0] };
const SIT_SLEEP = { ...SIT_B, lean: -0.15, head: 0.55, headSide: 0.35, aL: [0.1, 0.25, 0.2, 0], aR: [0.1, 0.25, 0.2, 0] };
const SIT_LAUGH = t => ({ ...SIT_B, lean: -0.2 + 0.08 * Math.sin(t * 18), head: -0.35, aL: [0.8, 0.1, 1.6, 0], aR: [0.5, 0.2, 0.6, 0] });
const SIT_BAGS = { ...SIT_B, aL: [0.15, 0.35, 0.1, 0], aR: [0.15, 0.35, 0.1, 0] };
const SIT_TALK = t => ({ ...SIT_B, head: -0.05, aR: [0.9 + 0.15 * Math.sin(t * 6), 0.3, 1.3, 0] });
const STAND_READ = { ...STAND, head: 0.38, aL: [0.55, 0.08, 1.75, 0], aR: [0.55, 0.08, 1.75, 0] };
const STAND_PHONE = { ...STAND, head: 0.42, aR: [0.6, 0.05, 1.9, 0], aL: [0.25, 0.15, 0.4, 0] };
const HOLD = { ...STAND, aL: [0.75, 0.1, 1.0, 0], aR: [0.75, 0.1, 1.0, 0] };
const EAT_ST = { ...STAND, head: 0.15, aR: [0.75, 0.05, 2.0, 0], aL: [0.6, 0.1, 1.2, 0] };
const BAGS_ST = { ...STAND, aL: [0.1, 0.35, 0.1, 0], aR: [0.1, 0.35, 0.1, 0] };
const SIT_GROUND = { lean: 0.1, head: 0.4, py: -0.42, L: [1.45, -0.2, 0.2], R: [1.45, -0.2, 0.2], aL: [0.2, 0.4, 0.3, 0], aR: [0.2, 0.4, 0.3, 0] };
const CHEER = t => ({ ...VICTORY, py: 0.05 * Math.abs(Math.sin(t * 8)) });

// ---------- winter town square ----------
const hemi = new THREE.HemisphereLight(0x8fa4d8, 0x2a2430, 0.55); scene.add(hemi);
const moon = new THREE.DirectionalLight(0xaebfff, 0.7); moon.position.set(-5, 9, 6); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(moon, moon.target);
const snowTex = noiseTex('#e6ecf6', 20000, 0.08); snowTex.repeat.set(10, 10);
const groundM = std(0xffffff, 0.9, 0, { map: snowTex });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), groundM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const pathM = std(0x8c93a3, 0.85); const path = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.6), pathM); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.005, 1.15); path.receiveShadow = true; scene.add(path);
// bench
const wood = std(0x7a5236, 0.7), iron = std(0x1b1d22, 0.5, 0.6);
for (let i = 0; i < 5; i++) sbox(4.6, 0.05, 0.09, wood, 0, 0.46, -0.78 + i * 0.1);
for (let i = 0; i < 3; i++) sbox(4.6, 0.09, 0.04, wood, 0, 0.66 + i * 0.13, -0.86);
for (const x of [-2.1, 0, 2.1]) { sbox(0.06, 0.46, 0.5, iron, x, 0.23, -0.6); sbox(0.06, 0.5, 0.06, iron, x, 0.75, -0.88); }
const benchSnow = sbox(4.6, 0.04, 0.12, std(0xf4f7fc, 0.9), 0, 0.91, -0.86);
// countdown billboard
const bbCv = document.createElement('canvas'); bbCv.width = 768; bbCv.height = 384; const bbCtx = bbCv.getContext('2d'); const bbTex = new THREE.CanvasTexture(bbCv); bbTex.colorSpace = THREE.SRGBColorSpace; let bbKey = '';
sbox(4.3, 2.25, 0.2, std(0x111216, 0.5, 0.4), 0, 3.6, -3.6); sbox(0.18, 2.6, 0.18, iron, -1.4, 1.3, -3.6); sbox(0.18, 2.6, 0.18, iron, 1.4, 1.3, -3.6);
const bb = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0), new THREE.MeshBasicMaterial({ map: bbTex, toneMapped: false })); bb.position.set(0, 3.6, -3.49); scene.add(bb);
function drawBB(lines) { const key = JSON.stringify(lines); if (key === bbKey) return; bbKey = key; const g = bbCtx; g.fillStyle = '#07080c'; g.fillRect(0, 0, 768, 384);
  g.strokeStyle = 'rgba(255,42,61,.6)'; g.lineWidth = 6; g.strokeRect(12, 12, 744, 360); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [s, y, size, col] of lines) { g.font = `900 ${size}px Inter, sans-serif`; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 24; g.fillText(s, 384, y); } g.shadowBlur = 0; bbTex.needsUpdate = true; }
// christmas tree
const tree = new THREE.Group(); tree.position.set(-3.6, 0, -2.6); scene.add(tree);
const treeM = std(0x1f5a35, 0.85); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.25 - i * 0.24, 1.2, 10), treeM); c.position.y = 0.9 + i * 0.7; c.castShadow = true; tree.add(c); }
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.5, 8), wood); trunk.position.y = 0.25; tree.add(trunk);
const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), emis(0xffd24a, 3)); star.position.y = 3.6; tree.add(star);
const bulbs = []; const bulbC = [0xff2a3d, 0xffd24a, 0x3aa8ff, 0x3ddc84];
for (let i = 0; i < 34; i++) { const h = 0.5 + rnd(i) * 2.6, r = (1.25 - (h - 0.4) / 0.7 * 0.24) * (1 - ((h - 0.3) % 0.7) / 1.4) * 0.95, a = i * 2.4; const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), emis(bulbC[i % 4], 3)); b.position.set(Math.cos(a) * r * 0.8, h + 0.2, Math.sin(a) * r * 0.8); tree.add(b); bulbs.push(b); }
// buildings with lit windows
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#3a3440'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 14; y += 34) for (let x = 14; x < w - 14; x += 32) { g.fillStyle = Math.random() < 0.55 ? (Math.random() < 0.75 ? '#ffd690' : '#ffb070') : '#1a1820'; g.fillRect(x, y, 18, 22); } });
const bldM = std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.55 });
const roofSnow = std(0xf0f4fa, 0.9);
for (let i = 0; i < 14; i++) { const w = 2.2 + rnd(i) * 2, h = 3 + rnd(i + 4) * 5, x = -14 + i * 2.3, z = -7.5 - rnd(i + 8) * 3; sbox(w, h, 2.5, bldM, x, h / 2, z); sbox(w + 0.1, 0.18, 2.6, roofSnow, x, h + 0.09, z); }
// lamps + string lights
const lampLights = [];
for (const x of [-5.2, 5.2]) { sbox(0.1, 3.2, 0.1, iron, x, 1.6, -1.3); const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), emis(0xffe0a8, 2.5)); head.position.set(x, 3.25, -1.3); scene.add(head); const l = new THREE.PointLight(0xffc888, 6, 7, 1.5); l.position.set(x, 3.0, -1.0); scene.add(l); lampLights.push(l); }
const strLights = []; for (let i = 0; i < 30; i++) { const u = i / 29, x = lerp(-5.2, 5.2, u), y = 3.2 - 0.7 * Math.sin(u * Math.PI); const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), emis(i % 2 ? 0xffd24a : 0xff2a3d, 3)); b.position.set(x, y, -1.3); scene.add(b); strLights.push(b); }
// snow piles
const piles = []; for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5 + rnd(i) * 0.5, 12, 8), std(0xf2f6fc, 0.9)); p.scale.y = 0.35; p.position.set(-8 + i * 2 + rnd(i + 3), 0, -2.2 - rnd(i + 6) * 1.5); p.receiveShadow = true; scene.add(p); piles.push(p); }
// summer finish line
const finish = new THREE.Group(); scene.add(finish); finish.position.set(0, 0, 1.15);
for (const x of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), std(0xeeeeee, 0.5)); p.position.set(x, 1.3, 0); p.rotation.y = 0; finish.add(p); p.position.z = 0; }
const banTex = canvasTex(512, 96, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(i * 32, 0, 32, 24); g.fillStyle = i % 2 ? '#fff' : '#111'; g.fillRect(i * 32, 24, 32, 24); } g.fillStyle = '#ff2a3d'; g.fillRect(0, 48, w, 48); g.fillStyle = '#fff'; g.font = '900 40px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', w / 2, 73); });
const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.56), std(0xffffff, 0.8, 0, { map: banTex, side: THREE.DoubleSide })); banner.position.set(0, 2.45, 0); banner.rotation.y = Math.PI / 2; finish.add(banner);
// (finish line is crossed along x, so the banner faces the camera when rotated back)
banner.rotation.y = 0; finish.children[0].position.set(-0.02, 1.3, -1.5); finish.children[1].position.set(-0.02, 1.3, 1.5); banner.rotation.y = Math.PI / 2;
const sun = new THREE.DirectionalLight(0xfff0d8, 0); sun.position.set(6, 10, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); scene.add(sun, sun.target);
function setSeason(summer) {
  const s = summer ? 1 : 0; groundM.color.setHex(summer ? 0x86b062 : 0xffffff); groundM.map = summer ? null : snowTex; groundM.needsUpdate = true;
  tree.visible = !summer; strLights.forEach(b => b.visible = !summer); piles.forEach(p => p.visible = !summer); benchSnow.visible = !summer; finish.visible = summer && T_ < 47.5;
  scene.background.setHex(summer ? 0x8fc3f0 : 0x0b0f1e); scene.fog.color.setHex(summer ? 0xbfdcf5 : 0x111830); scene.fog.density = summer ? 0.012 : 0.03;
  hemi.intensity = summer ? 1.1 : 0.55; hemi.color.setHex(summer ? 0xdff0ff : 0x8fa4d8); moon.intensity = summer ? 0 : 0.7; sun.intensity = summer ? 3.2 : 0; lampLights.forEach(l => l.intensity = summer ? 0 : 6);
  bldM.emissiveIntensity = summer ? 0.05 : 0.55; }

// ---------- characters ----------
const PPL = [
  { name: 'W1', col: '#b46bff', x: -1.6, promise: 'NEW YEAR, NEW ME.', res: 'jog', quit: 33.5, qdate: 'JAN 3', excuse: 'TOO SORE.' },
  { name: 'W2', col: '#3aa8ff', x: -0.8, promise: "I'LL READ 50 BOOKS.", res: 'read', quit: 35.5, qdate: 'JAN 7', excuse: 'JUST ONE VIDEO.' },
  { name: 'W3', col: '#3ddc84', x: 0.0, promise: "I'LL START SAVING.", res: 'save', quit: 37.5, qdate: "JAN 8: QUITTER'S DAY", excuse: 'SALE −70%!' },
  { name: 'W4', col: '#ff9a1f', x: 0.8, promise: 'NO MORE SUGAR.', res: 'diet', quit: 39.5, qdate: 'JAN 12', excuse: 'ONE BITE.' },
];
PPL.forEach(P => { P.ch = makeChar(false); setBulk(P.ch, 0.1); P.ch.glowCol = 'rgba(255,255,255,0.25)'; });
const HERO = { col: RED, x: 1.6 }; HERO.ch = makeChar(true); setBulk(HERO.ch, 0.1); HERO.ch.glowCol = 'rgba(255,55,70,0.6)';
const ALL = [...PPL.map(p => p.ch), HERO.ch];
function sitOn(ch, x, pose) { applyPose(ch, pose); orient(ch, [0, 0, 1]); pelvisAt(ch, [x, 0.56, -0.62]); }
function standIn(ch, x, z, pose, fwd = [0, 0, 1]) { applyPose(ch, pose); standAt(ch, [x, 0, z], fwd); }
const runPose = (t, sp = 11) => gaitPose(t * sp, true);

// ---------- calendar ----------
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
function dateAt(t) {
  if (t < 4.5) return [12, 15]; if (t < D1) return [12, 17];
  if (t < 28) return [12, Math.min(31, 17 + Math.floor((t - D1) / SEG) + Math.floor(prog(t, D1, 28) * 0))]; if (t < NY) return [12, 31];
  if (t < D2) { const K = [[NY, 1], [33.5, 3], [35.5, 7], [37.5, 8], [39.5, 12], [41, 12]]; let d = 1; for (const [a, v] of K) if (t >= a) d = v; return [1, d]; }
  return [6, 11]; }
const heroDay = t => { if (t < 4.5) return 0; const [m, d] = dateAt(t); if (m === 12) return d - 16; if (m === 1) return 15 + d; return 177; };

// ---------- montage plan 12-28 (10 beats) ----------
const BEATS = ['run', 'feast', 'read', 'sleep', 'runsnow', 'gifts', 'read2', 'phones', 'run2', 'laugh'];
const BENCH_LINES = { feast: 'ONE MORE COOKIE.', sleep: 'AFTER THE HOLIDAYS.', gifts: "I'LL START ON THE 1ST.", phones: 'NEW YEAR = NEW ME.', laugh: "HE'S CRAZY. IT'S DECEMBER." };

let props = [];   // 2D props to draw after sticks
let bubbles = [];
let T_ = 0;
function scene_(t) { T_ = t;
  props = []; bubbles = []; const summer = t >= D2; setSeason(summer);
  for (const c of ALL) { c.root.visible = true; c.root.quaternion.identity(); c.grey = 0; c.tag = null; c.phoneOn = false; c.book = false; c.tagLift = 0; c.santa = false; c.scarf = null; c.medal = false; }
  PPL.forEach(P => P.ch.scarf = P.col); HERO.ch.scarf = RED;
  let cam = { cp: [0, 1.7, 8.6], look: [0, 1.55, -0.6], fov: 50 };
  const h = HERO.ch;
  // billboard
  const [m, d] = dateAt(t);
  if (t < 28) drawBB([[`${32 - d}`, 150, 190, '#ff2a3d'], ['DAYS UNTIL JANUARY 1', 300, 46, '#ffffff']]);
  else if (t < NY - 0.1) drawBB([[`${Math.max(0, Math.ceil(NY - 0.2 - t) * 1)}`.replace(/^(\d+)$/, (s) => String(Math.min(10, Math.max(0, Math.ceil((NY - 0.2 - t) / 0.28))))), 190, 260, '#ff2a3d']]);
  else if (t < 34) drawBB([['HAPPY', 120, 110, '#ffd24a'], ['NEW YEAR', 250, 120, '#ffffff']]);
  else if (t < D2) drawBB([['NEW YEAR,', 130, 100, '#ffffff'], ['NEW YOU!', 260, 120, '#ff2a3d']]);
  else drawBB([['204', 150, 190, '#ff2a3d'], ['DAYS UNTIL JANUARY 1', 300, 46, '#ffffff']]);
  // ===== INTRO 0-12 =====
  if (t < D1) {
    const poses = [SIT_EAT, SIT_PHONE, SIT_BAGS, SIT_EAT];
    PPL.forEach((P, i) => { sitOn(P.ch, P.x, breathe(i === 0 || i === 3 ? { ...poses[i], aR: [0.75, 0.05, 1.6 + 0.4 * Math.sin(t * 3 + i), 0] } : poses[i], t + i)); if (i === 1) P.ch.phoneOn = true; if (i === 0) props.push(['cake', P.ch]); if (i === 3) props.push(['donut', P.ch]); if (i === 2) props.push(['bags', P.ch]);
      const a = 0.4 + i * 0.95; if (t > a && t < 4.4) bubbles.push([P.ch, P.promise, P.col, prog(t, a, a + 0.15)]); });
    if (t < 5.0) { sitOn(h, HERO.x, breathe(SIT_B, t)); }
    else if (t < 5.8) { const u = ease(prog(t, 5.0, 5.7)); applyPose(h, mixPose(SIT_B, STAND, u)); orient(h, [0, 0, 1]); pelvisAt(h, [HERO.x, lerp(0.56, 0.47, u), lerp(-0.62, -0.25, u)]); }
    else if (t < 7.6) { standIn(h, HERO.x, -0.25, breathe(STAND, t), [0, 0, 1]); if (t > 6.0) bubbles.push([h, 'WHY WAIT?', RED, prog(t, 6.0, 6.15)]); }
    else { const u = prog(t, 7.6, 12); const x = lerp(HERO.x, -5, u); applyPose(h, runPose(t)); standAt(h, [x, 0, lerp(-0.25, 1.15, prog(t, 7.6, 8.4))], [-1, 0, 0.0]);
      PPL.forEach((P, i) => { if (t > 8.2) { sitOn(P.ch, P.x, breathe(SIT_LAUGH(t + i), t)); P.ch.phoneOn = false; } }); props = props.filter(p => t < 8.2);
      if (t > 8.4 && t < 11.6) bubbles.push([PPL[1].ch, "IT'S NOT EVEN JANUARY!", '#ffffff', prog(t, 8.4, 8.55)]); }
    cam = t < 4.5 ? { cp: [0, 1.8, lerp(9.2, 8.2, prog(t, 0, 4.5))], look: [0, 1.6, -0.6], fov: 50 }
      : t < 7.6 ? { cp: [1.0, 1.25, 4.2], look: [1.35, 1.0, -0.5], fov: 46 }
      : { cp: [0.2, 1.6, 7.6], look: [0, 1.3, -0.2], fov: 50 };
  }
  // ===== DECEMBER MONTAGE 12-28 =====
  else if (t < 28) {
    const seg = Math.min(9, Math.floor((t - D1) / SEG)), lt = t - D1 - seg * SEG, b = BEATS[seg];
    PPL.forEach((P, i) => { P.ch.santa = true; let pose = SIT_B;
      if (b === 'feast') { pose = { ...SIT_EAT, aR: [0.75, 0.05, 1.6 + 0.4 * Math.sin(t * 4 + i), 0] }; props.push([i % 2 ? 'donut' : 'cake', P.ch]); }
      else if (b === 'sleep') pose = { ...SIT_SLEEP, head: 0.55 + 0.03 * Math.sin(t * 2 + i) };
      else if (b === 'gifts') { pose = SIT_BAGS; props.push(['bags', P.ch]); }
      else if (b === 'phones') { pose = SIT_PHONE; P.ch.phoneOn = true; }
      else if (b === 'laugh') pose = SIT_LAUGH(t + i);
      else pose = i % 2 ? SIT_PHONE : SIT_EAT, P.ch.phoneOn = i % 2 === 1;
      sitOn(P.ch, P.x, breathe(pose, t + i)); });
    if (b === 'sleep') bubbles.push([PPL[2].ch, 'Z z z', '#9fb4ff', 1]);
    if (BENCH_LINES[b]) bubbles.push([PPL[b === 'laugh' ? 1 : b === 'gifts' ? 2 : b === 'phones' ? 0 : 3].ch, BENCH_LINES[b], '#ffffff', prog(lt, 0.1, 0.25)]);
    if (b.startsWith('run')) { const x = lerp(-3, 3, lt / SEG); applyPose(h, runPose(t, 12)); standAt(h, [x, 0, 1.15], [1, 0, 0]); cam = { cp: [x - 0.6, 1.1, 4.6], look: [x + 0.2, 1.0, 1.1], fov: 46 };
      PPL.forEach(P => P.ch.root.visible = b !== 'runsnow'); }
    else if (b.startsWith('read')) { standIn(h, 4.9, -0.9, breathe(STAND_READ, t), [-0.3, 0, 1]); h.book = true; cam = { cp: [5.6, 1.6, 2.6], look: [4.9, 1.3, -0.9], fov: 44 }; }
    else if (b === 'laugh') { const x = lerp(-3.5, 3.5, lt / SEG); applyPose(h, runPose(t, 12)); standAt(h, [x, 0, 1.15], [1, 0, 0]); cam = { cp: [0, 1.6, 7.2], look: [0, 1.2, -0.3], fov: 50 }; }
    else { h.root.visible = false; cam = { cp: [lerp(-0.4, 0.4, lt / SEG), 1.5, 5.2], look: [0, 1.1, -0.6], fov: 46 }; }
  }
  // ===== NEW YEAR'S EVE 28-31 =====
  else if (t < NY) {
    PPL.forEach((P, i) => { P.ch.santa = true; if (t < 30.8) sitOn(P.ch, P.x, breathe({ ...SIT_B, head: -0.3 }, t + i)); else standIn(P.ch, P.x, -0.2, CHEER(t + i)); });
    if (t < 30.8) standIn(h, 1.2, 0.5, breathe({ ...STAND, head: -0.25 }, t), [0, 0, 1]); else standIn(h, 1.2, 0.5, breathe(STAND, t), [0, 0, 1]);
    cam = { cp: [0, lerp(1.4, 1.9, prog(t, 28, 31)), lerp(7.6, 9.4, prog(t, 28, 31))], look: [0, lerp(2.2, 2.6, prog(t, 28, 31)), -1.5], fov: 50 };
  }
  // ===== JANUARY 31-44 =====
  else if (t < D2) {
    const xs = [-2.4, -1.2, 0.0, 1.2];
    PPL.forEach((P, i) => { const ch = P.ch; const q = t >= P.quit; const x = xs[i], z = 0.0;
      if (t < 41) {
        if (!q) {
          if (P.res === 'jog') { applyPose(ch, gaitPose(t * 9 + i, true)); standAt(ch, [x, 0, z], [0.3, 0, 1]); }
          else if (P.res === 'read') { standIn(ch, x, z, breathe(STAND_READ, t + i)); ch.book = true; }
          else if (P.res === 'save') { standIn(ch, x, z, breathe(HOLD, t + i)); props.push(['piggy', ch]); }
          else { standIn(ch, x, z, breathe(HOLD, t + i)); props.push(['salad', ch]); }
        } else {
          ch.grey = clamp((t - P.quit) / 0.3); ch.tag = P.excuse; ch.tagCol = '#c9ccd2';
          if (P.res === 'jog') { applyPose(ch, SIT_GROUND); orient(ch, [0, 0, 1]); pelvisAt(ch, [x, 0.12, z]); }
          else if (P.res === 'read') { standIn(ch, x, z, breathe(STAND_PHONE, t + i)); ch.phoneOn = true; }
          else if (P.res === 'save') { standIn(ch, x, z, breathe(BAGS_ST, t + i)); props.push(['bags', ch]); }
          else { standIn(ch, x, z, breathe(EAT_ST, t + i)); props.push(['donut', ch]); }
        }
        if (t > NY + 0.2 && t < 33.3) bubbles.push([ch, ['DAY 1!', 'PAGE 1!', '$0 SPENT!', 'NO SUGAR!'][i], P.col, prog(t, NY + 0.2 + i * 0.3, NY + 0.35 + i * 0.3)]);
      } else ch.root.visible = false; });
    if (t < 41) { const u = ((t - NY) / 3.2) % 1; const x = lerp(-4.5, 4.5, u); applyPose(h, runPose(t, 12)); standAt(h, [x, 0, 1.4], [1, 0, 0]);
      const qp = PPL.find(P => t >= P.quit && t < P.quit + 1.3);
      cam = qp ? { cp: [xs[PPL.indexOf(qp)] + 0.4, 1.3, 3.2], look: [xs[PPL.indexOf(qp)], 1.0, 0], fov: 46 } : { cp: [-0.6, 1.6, 8.0], look: [-0.6, 1.2, 0], fov: 50 }; }
    else { const x = lerp(-3, 1.5, prog(t, 41, 44)); applyPose(h, runPose(t, 10)); standAt(h, [x, 0, 1.15], [1, 0, 0]); cam = { cp: [x - 1.6, 0.9, 4.8], look: [x + 0.3, 1.1, 0.8], fov: 46 }; }
  }
  // ===== SUMMER 44-60 =====
  else {
    PPL.forEach((P, i) => { const ch = P.ch; ch.grey = 0.75; sitOn(ch, P.x, breathe(i === 1 ? SIT_PHONE : i === 0 ? SIT_TALK(t) : SIT_B, t + i)); ch.phoneOn = i === 1; if (i === 3) props.push(['donut', ch]); if (i === 2) props.push(['bags', ch]); });
    if (t > 50.0 && t < 53.4) bubbles.push([PPL[0].ch, 'NEXT YEAR.', '#ffffff', prog(t, 50.0, 50.15)]);
    if (t > 51.0 && t < 53.4) bubbles.push([PPL[3].ch, 'FOR SURE.', '#ffffff', prog(t, 51.0, 51.15)]);
    h.medal = t > 46.4;
    if (t < 47.5) { const x = lerp(-4.5, 2.5, prog(t, 44, 47.5)); applyPose(h, t < 46.4 ? runPose(t, 12) : mixPose(runPose(t, 12), VICTORY, ease(prog(t, 46.4, 46.9)))); standAt(h, [x, 0, 1.15], [1, 0, 0]);
      cam = { cp: [lerp(-1.2, 1.4, prog(t, 44, 47.5)), 1.2, 4.9], look: [x + 0.4, 1.2, 1.1], fov: 46 }; }
    else if (t < 49.5) { applyPose(h, breathe(VICTORY, t)); standAt(h, [2.5, 0, 1.15], [0, 0, 1]); cam = { cp: [2.6, 1.35, 3.4], look: [2.5, 1.25, 1.15], fov: 44 }; }
    else { const x = lerp(2.5, -0.6, ease(prog(t, 53.2, 56.5))); if (t < 53.2) standIn(h, 2.5, 1.15, breathe(STAND, t), [-1, 0, 0.2]); else if (t < 56.5) { applyPose(h, gaitPose(t * 7, false)); standAt(h, [x, 0, 1.15], [-1, 0, 0]); } else standIn(h, -0.6, 1.15, breathe(STAND, t), [lerp(-1, 0, ease(prog(t, 56.5, 57.2))), 0, lerp(0, 1, ease(prog(t, 56.5, 57.2)))]);
      cam = { cp: [lerp(0.6, 0, prog(t, 49.5, 60)), lerp(1.7, 1.5, prog(t, 49.5, 60)), lerp(8.2, 6.4, prog(t, 49.5, 60))], look: [0, 1.4, -0.3], fov: 50 }; }
  }
  return cam;
}

// ---------- 2D props, bubbles, fx ----------
function drawProps() {
  for (const [kind, ch] of props) { if (!ch.root.visible) continue; const hR = scr(ch.arms.R.hand), hL = scr(ch.arms.L.hand); const k = kAt(hR); const hm = { x: (hR.x + hL.x) / 2, y: (hR.y + hL.y) / 2 };
    octx.save(); octx.lineWidth = Math.max(3, 0.02 * k); octx.strokeStyle = DARK;
    if (kind === 'cake') { octx.translate(hR.x, hR.y - 0.02 * k); octx.fillStyle = '#f4e1c1'; octx.beginPath(); octx.moveTo(-0.08 * k, 0.03 * k); octx.lineTo(0.08 * k, 0.03 * k); octx.lineTo(0.02 * k, -0.08 * k); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = '#ff6b8a'; octx.fillRect(-0.05 * k, -0.02 * k, 0.1 * k, 0.025 * k); octx.fillStyle = RED; octx.beginPath(); octx.arc(0.02 * k, -0.09 * k, 0.018 * k, 0, 7); octx.fill(); }
    else if (kind === 'donut') { octx.translate(hR.x, hR.y - 0.03 * k); octx.fillStyle = '#d99a5b'; octx.beginPath(); octx.arc(0, 0, 0.065 * k, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = '#ff7eb6'; octx.beginPath(); octx.arc(0, -0.006 * k, 0.05 * k, 0, 7); octx.fill(); octx.fillStyle = '#2a1a12'; octx.beginPath(); octx.arc(0, 0, 0.02 * k, 0, 7); octx.fill(); }
    else if (kind === 'bags') { for (const [hh, c, lbl] of [[hL, '#ff2a3d', 'SALE'], [hR, '#ffd24a', '%']]) { octx.save(); octx.translate(hh.x, hh.y + 0.04 * k); octx.fillStyle = c; octx.beginPath(); octx.roundRect(-0.07 * k, 0, 0.14 * k, 0.16 * k, 0.01 * k); octx.fill(); octx.stroke(); octx.beginPath(); octx.arc(0, 0, 0.035 * k, Math.PI, 0); octx.stroke(); octx.fillStyle = '#fff'; octx.font = `900 ${Math.round(0.045 * k)}px Inter`; octx.textAlign = 'center'; octx.fillText(lbl, 0, 0.1 * k); octx.restore(); } }
    else if (kind === 'piggy') { octx.translate(hm.x, hm.y - 0.04 * k); octx.fillStyle = '#ff9ec4'; octx.beginPath(); octx.ellipse(0, 0, 0.11 * k, 0.08 * k, 0, 0, 7); octx.fill(); octx.stroke(); octx.beginPath(); octx.ellipse(0.1 * k, 0, 0.03 * k, 0.03 * k, 0, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = DARK; octx.fillRect(-0.03 * k, -0.08 * k, 0.06 * k, 0.012 * k); octx.beginPath(); octx.arc(0.04 * k, -0.02 * k, 0.01 * k, 0, 7); octx.fill(); }
    else if (kind === 'salad') { octx.translate(hm.x, hm.y - 0.02 * k); octx.fillStyle = '#3fa34d'; octx.beginPath(); octx.arc(0, -0.02 * k, 0.09 * k, Math.PI, 0); octx.fill(); octx.fillStyle = '#f2f2f2'; octx.beginPath(); octx.arc(0, -0.02 * k, 0.11 * k, 0, Math.PI); octx.fill(); octx.stroke(); octx.fillStyle = RED; octx.beginPath(); octx.arc(-0.03 * k, -0.06 * k, 0.02 * k, 0, 7); octx.fill(); }
    octx.restore(); }
}
function drawWear(list) {   // scarves, santa hats, medal
  for (const ch of list) { if (!ch.root.visible) continue; const n = scr(ch.neck), hd = scr(ch.neck, 0, 0.17, 0), pel = scr(ch.pelvis); const k = kAt(n); const ol = Math.max(3, 0.022 * k);
    const col = ch.grey > 0.5 ? mixHex(ch.scarf, '#6e7279', 0.7) : ch.scarf;
    if (ch.scarf) { octx.save(); octx.fillStyle = col; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.roundRect(n.x - 0.1 * k, n.y - 0.035 * k, 0.2 * k, 0.07 * k, 0.03 * k); octx.fill(); octx.stroke();
      octx.beginPath(); octx.roundRect(n.x + 0.02 * k, n.y, 0.055 * k, 0.17 * k, 0.02 * k); octx.fill(); octx.stroke(); octx.restore(); }
    if (ch.santa) { const r = 0.165 * k; octx.save(); octx.translate(hd.x, hd.y - r * 0.55); octx.fillStyle = '#d81e30'; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.moveTo(-r * 0.95, 0); octx.quadraticCurveTo(-r * 0.3, -r * 1.5, r * 0.9, -r * 1.1); octx.lineTo(r * 0.95, 0); octx.closePath(); octx.fill(); octx.stroke();
      octx.fillStyle = '#fff'; octx.beginPath(); octx.roundRect(-r * 1.05, -r * 0.12, r * 2.1, r * 0.3, r * 0.15); octx.fill(); octx.stroke(); octx.beginPath(); octx.arc(r * 0.9, -r * 1.1, r * 0.2, 0, 7); octx.fill(); octx.stroke(); octx.restore(); }
    if (ch.medal) { const mx = lerp(n.x, pel.x, 0.3), my = lerp(n.y, pel.y, 0.3); octx.save(); octx.strokeStyle = RED; octx.lineWidth = 0.025 * k; octx.beginPath(); octx.moveTo(n.x - 0.06 * k, n.y); octx.lineTo(mx, my); octx.lineTo(n.x + 0.06 * k, n.y); octx.stroke();
      octx.fillStyle = '#f2c230'; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.shadowColor = '#ffd24a'; octx.shadowBlur = 0.2 * k; octx.beginPath(); octx.arc(mx, my + 0.04 * k, 0.05 * k, 0, 7); octx.fill(); octx.stroke(); octx.restore(); } }
}
function drawBubbles() { if (CLEAN) return; for (const [ch, s, col, a] of bubbles) { if (a <= 0 || !ch.root.visible) continue; const q = scr(ch.neck, 0, 0.2, 0); const k = kAt(q); const fs = clamp(0.13 * k, 28, 44);
    octx.save(); octx.globalAlpha = a; octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '1px'; const w = octx.measureText(s).width + fs * 1.1, hh = fs * 1.7; const x = clamp(q.x, w / 2 + 20, W - w / 2 - 20), y = clamp(q.y - 0.62 * k, 330, H - 420);
    octx.fillStyle = 'rgba(255,255,255,.96)'; octx.strokeStyle = col === '#ffffff' ? DARK : col; octx.lineWidth = 5; octx.beginPath(); octx.roundRect(x - w / 2, y - hh / 2, w, hh, hh / 2); octx.fill(); octx.stroke();
    octx.beginPath(); octx.moveTo(q.x - 12, y + hh / 2 - 2); octx.lineTo(q.x, y + hh / 2 + 22); octx.lineTo(q.x + 12, y + hh / 2 - 2); octx.fill();
    octx.fillStyle = DARK; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, x, y + 2); octx.restore(); } }
function snow(t, summer) { if (summer) return; const heavy = t > 18.4 && t < 20 ? 2 : t > 41 && t < D2 ? 2.2 : 1; octx.save(); octx.fillStyle = 'rgba(255,255,255,.85)';
  const n = Math.floor(110 * heavy); for (let i = 0; i < n; i++) { const sp = 60 + rnd(i) * 90, x = (rnd(i + 3) * W + Math.sin(t * 1.3 + i) * 30 + t * 25 * heavy) % W, y = (rnd(i + 9) * H + t * sp * heavy) % H; const r = 2 + rnd(i + 5) * 4; octx.globalAlpha = 0.4 + 0.5 * rnd(i + 2); octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.fill(); } octx.restore(); }
function fireworks(t) { if (t < NY || t > NY + 3.5) return; octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let f = 0; f < 7; f++) { const t0 = NY + f * 0.45, d = t - t0; if (d < 0 || d > 1.6) continue; const cx = 160 + rnd(f) * 760, cy = 300 + rnd(f + 7) * 420; const col = ['#ff2a3d', '#ffd24a', '#3aa8ff', '#3ddc84', '#ff7eb6'][f % 5];
    for (let i = 0; i < 36; i++) { const a = i / 36 * 7, r = easeOut(d / 1.0) * (150 + rnd(f + i) * 60); octx.globalAlpha = 1 - d / 1.6; octx.fillStyle = col; octx.beginPath(); octx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r + d * d * 60, 5, 0, 7); octx.fill(); } }
  octx.restore(); }
function pill(label, y, col, alpha = 1, scale = 1, fs = 54) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; const w = octx.measureText(label).width + fs * 1.3;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 3); octx.restore(); }
function stamp(t, t0, label) { const d = t - t0; if (d < 0 || d > 1.6) return; const a = prog(d, 0, 0.1) * (1 - prog(d, 1.3, 1.6)), s = lerp(1.8, 1, easeOut(prog(d, 0, 0.2)));
  octx.save(); octx.globalAlpha = a; octx.translate(W / 2, 640); octx.rotate(-0.1); octx.scale(s, s); octx.font = `900 60px ${FONT}`; octx.letterSpacing = '4px'; const w = octx.measureText(label).width + 80; octx.strokeStyle = RED; octx.lineWidth = 8; octx.beginPath(); octx.roundRect(-w / 2, -58, w, 116, 14); octx.stroke();
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(label, 3, 4); octx.restore(); }
function cap(s, a, y, col = '#fff', size = 46) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : null); }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const cam = scene_(t); const summer = t >= D2;
  bulbs.forEach((b, i) => b.material.emissiveIntensity = (Math.floor(t * 3 + i) % 3) ? 3 : 0.6);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.08 * pulse(t, D2, 0.4) + 0.06 * pulse(t, NY, 0.4); PPL.forEach(P => shk += 0.04 * pulse(t, P.quit, 0.25)); const kk = Math.floor(t * 60);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = summer ? 0.25 : 0.55; composer.render(); HH = H; OFFY = 0;
  octx.drawImage(renderer.domElement, 0, 0, W, H);
  drawSticks(ALL, null, t); drawWear(ALL); drawProps();
  snow(t, summer); fireworks(t); drawBubbles();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, summer ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  if (t > 41 && t < D2) overlay('#000', 0.25 * prog(t, 41, 42));
  if (!CLEAN) { const tg = octx.createLinearGradient(0, 0, 0, 560); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 560); }
  if (!CLEAN) { const hy = TT ? 230 : 160; const [m, d] = dateAt(t);
    const lbl = t >= NY - 0.25 && t < NY + 0.8 ? '00:00' : `${MON[m - 1]} ${d}`;
    pill(lbl, hy, t >= NY && t < D2 ? RED : summer ? RED : null, prog(t, 0.1, 0.4), 1 + 0.15 * pulse(t, NY, 0.4) + 0.1 * pulse(t, D1, 0.3) + 0.1 * pulse(t, D2, 0.3));
    const hd = heroDay(t); if (hd > 0) text(`HIS STREAK: DAY ${hd}`, W / 2, hy + 82, 30, 800, RED, 4, prog(t, 7.6, 8.0), 'center', REDA(.7));
    const cy = hy + 150;
    cap('EVERYONE WAITS FOR JANUARY 1st.', prog(t, 0.3, 0.6) * (1 - prog(t, 4.2, 4.5)), cy);
    cap('HE STARTED ON A RANDOM THURSDAY.', prog(t, 5.2, 5.5) * (1 - prog(t, 11.6, 11.9)), cy, RED);
    if (t > D1 && t < 28) { const seg = Math.min(9, Math.floor((t - D1) / SEG)), b = BEATS[seg]; cap(b.startsWith('run') || b.startsWith('read') ? 'WHILE THEY WAITED...' : 'THEY WAITED.', 1, cy, b.startsWith('run') || b.startsWith('read') ? RED : '#fff', 40); }
    cap('"THIS YEAR IS MY YEAR!"', prog(t, NY + 0.2, NY + 0.4) * (1 - prog(t, 33.2, 33.4)), cy, '#ffd24a');
    PPL.forEach(P => stamp(t, P.quit, P.qdate));
    cap('DAY 27. EVERYONE ELSE QUIT.', prog(t, 41.2, 41.5) * (1 - prog(t, 43.6, 43.8)), cy, RED);
    cap('JUNE. HIS FIRST HALF MARATHON.', prog(t, 44.4, 44.7) * (1 - prog(t, 49.2, 49.5)), cy, '#fff');
    cap('AND THEM?', prog(t, 49.6, 49.9) * (1 - prog(t, 53.0, 53.3)), cy, '#fff');
    cap("DON'T WAIT FOR JANUARY.", prog(t, 54.2, 54.5) * (1 - prog(t, 59.0, 59.3)), cy, RED, 50);
  }
  overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.3) + 0.5 * pulse(t, NY, 0.3));
  overlay('#000', Math.max(prog(t, 59.2, 60), t < 0.1 ? 1 - t / 0.1 : 0));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
