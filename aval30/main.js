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
    const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d); const b = Math.max(0, ch.bulk), fat = ch.fat;
    const P = { head: scr(ch.neck, 0, 0.17, 0), neck: scr(ch.neck), pel: scr(ch.pelvis, 0, 0.02, 0) };
    for (const s of ['L', 'R']) { const A = ch.arms[s], Lg = ch.legs[s]; P['s' + s] = scr(A.sho); P['e' + s] = scr(A.el); P['h' + s] = scr(A.hand); P['p' + s] = scr(Lg.hip); P['k' + s] = scr(Lg.knee); P['f' + s] = scr(Lg.foot); }
    const far = P.sL.z > P.sR.z ? 'L' : 'R', near = far === 'L' ? 'R' : 'L';
    const ol = Math.max(3, 0.022 * k);
    const base = mixHex('#f6f7fa', '#6e7279', ch.grey), shade = mixHex('#d8dce3', '#5b5f66', ch.grey);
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
    octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
    const glow = ch.grey > 0.5 ? 'rgba(0,0,0,0)' : (ch.glowCol || (ch.red ? 'rgba(255,70,80,0.5)' : 'rgba(255,255,255,0.28)'));
    octx.shadowColor = glow; octx.shadowBlur = (ch.glowK || 0.3) * k; octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2;
    for (const sh of shapes) if (sh.pts) { poly(sh.pts); octx.fill(); octx.stroke(); }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)';
    for (const sh of shapes) {
      if (sh.line) { octx.beginPath(); octx.moveTo(...sh.line[0]); octx.quadraticCurveTo(...sh.line[1], ...sh.line[2]); octx.strokeStyle = 'rgba(10,12,16,0.35)'; octx.lineWidth = sh.w; octx.stroke(); continue; }
      poly(sh.pts); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill();
    }
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill();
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
// ================= AVALANCHE — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const TS = 0.3, groundY = x => -x * TS;
// gap = distance (world units) between the skier and the avalanche front; speed = skier speed
const PANELS = [
  { name: 'EGO', sub: 'Stops to film it.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', outT: 8.75, stamp: 'BURIED', sky: ['#1a1030', '#6a5088', '#ffc0a0'],
    speed: t => t < 6.0 ? 3.5 : Math.max(0, 3.5 - (t - 6.0) * 10), gap: [[5, 12], [6, 7.5], [8.75, 0], [12, -12]] },
  { name: 'LAZINESS', sub: 'Needs a break.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', outT: 13.55, stamp: 'BURIED', sky: ['#20140c', '#8a6040', '#ffd090'],
    speed: t => t < 10.0 ? 3.2 : Math.max(0, 3.2 - (t - 10.0) * 8), gap: [[5, 12], [10, 6.5], [13.55, 0], [17, -12]] },
  { name: 'MOTIVATION', sub: 'Full speed. No control.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', outT: 18.35, stamp: 'BURIED', sky: ['#0c1430', '#3a5a90', '#c0d8ff'],
    speed: t => t < D1 ? 3.3 : t < 12.0 ? 6.0 : Math.max(0, 6.0 - (t - 12.0) * 9), gap: [[5, 12], [12, 18], [14, 11], [18.35, 0], [22, -12]] },
];
const HERO = { name: 'DISCIPLINE', sub: 'Trained for this.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', outT: 99, sky: ['#1a0a14', '#7a3048', '#ffb090'],
  speed: t => t < 25.2 ? (t < D2 ? 4.0 : 5.0) : Math.max(0, 5.0 - (t - 25.2) * 12), gap: [[5, 12], [19, 7], [22.78, 1.0], [23, 1.0], [24.4, 1.2], [25.2, 2.6], [27, 7]] };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.s = new Float32Array(NS); let s = 0; for (let k = 0; k < NS; k++) { s += P.speed(k * DT) * DT; P.s[k] = s; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
const pw = (t, pts) => { if (t < pts[0][0]) return 99; for (let i = 0; i < pts.length - 1; i++) if (t < pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], prog(t, pts[i][0], pts[i + 1][0])); return pts[pts.length - 1][1]; };
const gapAt = (P, t) => pw(t, P.gap);

// ---------- snowy slope ----------
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x405070, 0.9); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffd0b0, 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key, key.target);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.72, c[2]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
ALL.forEach(P => { P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.5); });
const snowTex = noiseTex('#d8e0ec', 9000, 0.12); snowTex.repeat.set(30, 8);
const snowM = std(0xc4ccda, 1.0, 0, { map: snowTex });
const slope = new THREE.Group(); slope.rotation.z = -Math.atan(TS); scene.add(slope);
const plane = new THREE.Mesh(new THREE.PlaneGeometry(160, 50), snowM); plane.rotation.x = -Math.PI / 2; plane.receiveShadow = true; slope.add(plane);
const trunkM = std(0x3a2a22, 0.9), pineM = std(0x1e3a30, 0.85), capM = std(0xeef2f8, 1.0);
const TREES = [];
for (let i = 0; i < 30; i++) { const g = new THREE.Group(); const h = 1.3 + rnd(i + 40) * 1.6;
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), trunkM); tr.position.y = 0.25; g.add(tr);
  for (let k = 0; k < 3; k++) { const r = (0.62 - k * 0.15) * h / 2, y = 0.4 + k * h * 0.26; const c = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.45, 7), pineM); c.position.y = y + h * 0.22; c.castShadow = true; g.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.2, 7), capM); cap.position.y = y + h * 0.36; g.add(cap); }
  const z = -1.8 - rnd(i + 5) * 9; g.userData = { x0: i * 1.9 + rnd(i + 2) * 1.2, z }; scene.add(g); TREES.push(g); }
const rockM = std(0x3a3e48, 0.9);
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + rnd(i + 70) * 0.25, 0), rockM); m.castShadow = true; m.userData = { x0: i * 4.7 + rnd(i + 71) * 2, z: -0.8 - rnd(i + 72) * 4 }; scene.add(m); TREES.push(m); }
const MTS = []; const mtM = std(0xe8eef8, 1.0, 0, { flatShading: true }), mtD = std(0x6a7488, 1.0, 0, { flatShading: true });
for (let i = 0; i < 9; i++) { const h = 14 + rnd(i + 90) * 14; const m = new THREE.Mesh(new THREE.ConeGeometry(h * 0.8, h, 6), i % 2 ? mtM : mtD); m.position.set(-40 + i * 11 + rnd(i) * 5, -6 + h / 2 - 2, -45 - rnd(i + 3) * 15); scene.add(m); MTS.push(m); }
function placeWorld(s) { for (const g of TREES) { const x = ((g.userData.x0 - s) % 57 + 57 + 20) % 57 - 20; g.position.set(x, groundY(x) - 0.02, g.userData.z); }
  snowTex.offset.x = s / 160 * 30; }

// ---------- skiers ----------
const SKI = { lean: 0.32, head: -0.2, py: -0.1, L: [0.55, -0.95, 0.12], R: [0.5, -0.9, 0.12], aL: [0.75, 0.35, 0.55, 0], aR: [0.75, 0.35, 0.55, 0] };
const TUCK = { lean: 0.7, head: -0.55, py: -0.22, L: [1.05, -1.65, 0.12], R: [1.0, -1.6, 0.12], aL: [1.2, 0.2, 1.2, 0], aR: [1.2, 0.2, 1.2, 0] };
const PUSHP = { ...SKI, lean: 0.45, aL: [-0.5, 0.3, 0.2, 0], aR: [-0.5, 0.3, 0.2, 0] };
const SELFIE = { ...STAND, lean: -0.05, head: -0.3, aR: [2.3, 0.35, 0.6, 0], aL: [0.4, 1.0, 0.3, 0] };
const SIT_SNOW = { ...SIT, lean: -0.25, head: 0.2, L: [1.3, -0.4, 0.2], R: [1.2, -0.3, 0.25], aL: [-0.6, 0.4, 0.2, 0], aR: [-0.6, 0.4, 0.2, 0] };
const PANIC = t => ({ lean: -0.1, head: -0.35, L: [0.2 + 0.3 * Math.sin(t * 14), -0.4, 0.15], R: [0.2 - 0.3 * Math.sin(t * 14), -0.4, 0.15], aL: [0.3, 2.6 + 0.2 * Math.sin(t * 12), 0.2, 0], aR: [0.3, 2.6 + 0.2 * Math.cos(t * 12), 0.2, 0] });
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.4);
function skiPose(t, k = 1) { const c = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 0.8 * k); return mixPose(SKI, PUSHP, c * 0.8); }
function placeAll(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null; ch.root.quaternion.identity(); P.skis = 1; P.spin = 0;
  let pose = skiPose(t + (P.hex % 7) * 0.13), fwd = [1, 0, 0], py = 0.07;
  if (P === EGO && t > 6.0) { pose = mixPose(SKI, SELFIE, ease(prog(t, 6.05, 6.5))); ch.phoneOn = t > 6.4; fwd = [lerp(1, -0.7, ease(prog(t, 6.0, 6.5))), 0, 0.7]; if (t > 6.5) P.say = ['THIS IS EPIC!', '#e3c6ff', prog(t, 6.5, 6.65)]; }
  if (P === LAZ && t > 10.0) { const u = ease(prog(t, 10.2, 10.7)); pose = mixPose(SKI, SIT_SNOW, u); py -= 0.38 * u; fwd = [1, 0, 0.35 * u]; if (t > 10.8) P.say = ['JUST 5 MINUTES...', '#ffd29a', prog(t, 10.8, 11.0)]; }
  if (P === MOT) { if (t > 5.2 && t < 12) pose = mixPose(skiPose(t, 1.6), TUCK, 0.6); if (t > 7.0 && t < 10.5) P.say = ['FULL SPEED!!', '#bfe2ff', prog(t, 7.0, 7.15)];
    if (t > 12.0) { const u = prog(t, 12.0, 12.6); P.spin = u < 1 ? -ease(u) * Math.PI * 2 : 0; py += 0.5 * Math.sin(u * Math.PI); P.skis = t > 12.15 ? 0 : 1;
      pose = u < 1 ? TUCK : mixPose(SIT_SNOW, { ...SIT_SNOW, lean: 0.4, head: 0.5 }, ease(prog(t, 12.6, 13.2))); if (u >= 1) py -= 0.38; if (t > 14.3) P.say = ["I CAN'T GET UP...", '#bfe2ff', prog(t, 14.3, 14.5)]; } }
  if (P === HERO) { if (t > 19 && t < D2) pose = mixPose(skiPose(t, 0.8), TUCK, 0.35); if (t >= D2 && t < 25.2) pose = mixPose(skiPose(t, 1.3), TUCK, 0.5);
    if (t >= 25.2) { const u = ease(prog(t, 25.2, 25.55)); pose = mixPose(mixPose(SKI, TUCK, 0.5), VICTORY, ease(prog(t, 25.45, 25.8))); fwd = [lerp(1, 0.35, u), 0, lerp(0, 0.9, u)]; } }
  const d = t - P.outT;
  if (d > -0.9 && P !== HERO) { pose = mixPose(pose, PANIC(t), ease(prog(d, -0.9, -0.5))); fwd = [0.2, 0, 0.9]; P.say = null; P.spin = 0; }
  if (d > 0) { ch.grey = clamp(d / 0.35); ch.root.visible = d < 0.5; }
  applyPose(ch, pose); orient(ch, fwd); ch.root.position.set(0, groundY(0) + py, 0);
  if (P.spin) { ch.root.rotateZ(P.spin); }
}
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
// ---------- panel frame ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.outT + 0.3, gq = clamp((t - P.outT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq + 0.25 * prog(t, 20.5, 22.6); octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col); text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.75)', 1, 1, 'left'); octx.restore();
  const gq0 = gapAt(P, t); const m = t < D1 ? '—' : gq0 <= 0 ? '0 m' : Math.round(gq0 * 10) + ' m';
  octx.save(); octx.globalAlpha = appear; text('AVALANCHE', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 84, 900, out ? '#6b6e75' : (gq0 < 4 && t > D1 ? RED : '#fff'), 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = 300;
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - w / 2 + 10, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = RED; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -36, w, 72, 10); octx.stroke();
    octx.font = `900 42px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = RED; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.7)')); octx.restore(); }
function drawSay(P) { if (!P.say || P.say[2] <= 0 || CLEAN) return; const q = scr(P.ch.neck, 0, 0.2, 0); const k = kAt(q);
  text(P.say[0], clamp(q.x + 0.3 * k, 0, W - 440), clamp(q.y - 0.25 * k, OFFY + 170, OFFY + HH - 30), 32, 900, P.say[1], 3, P.say[2], 'left', 'rgba(0,0,0,.9)'); }
// skis + poles (2D)
function drawGear(P, t, front) { const ch = P.ch; if (!ch.root.visible) return; const g = ch.grey;
  const skiCol = mixHex(P.col, '#777a80', g);
  if (!front && P.skis) for (const s of ['L', 'R']) { const f = scr(ch.legs[s].foot, 0, -0.03, 0); const k = kAt(f); const a = Math.atan(TS) * (P === LAZ && t > 10.3 ? 0.4 : 1) + (P.spin || 0);
    octx.save(); octx.translate(f.x, f.y); octx.rotate(a); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.09 * k; octx.beginPath(); octx.moveTo(-0.5 * k, 0); octx.lineTo(0.55 * k, 0); octx.quadraticCurveTo(0.68 * k, 0, 0.72 * k, -0.1 * k); octx.stroke();
    octx.strokeStyle = skiCol; octx.lineWidth = 0.035 * k; octx.beginPath(); octx.moveTo(-0.45 * k, 0); octx.lineTo(0.52 * k, 0); octx.stroke(); octx.restore(); }
  if (front && P.skis && !(P === EGO && t > 6.2) && !(P === LAZ && t > 10.4)) for (const s of ['L', 'R']) { const h = scr(ch.arms[s].hand); const k = kAt(h); const gx = h.x - 0.55 * k, gy = h.y + 0.75 * k;
    octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.beginPath(); octx.moveTo(h.x + 0.05 * k, h.y - 0.05 * k); octx.lineTo(gx, gy); octx.stroke();
    octx.strokeStyle = '#c8ccd4'; octx.lineWidth = 0.022 * k; octx.beginPath(); octx.moveTo(h.x + 0.04 * k, h.y - 0.04 * k); octx.lineTo(gx, gy); octx.stroke(); octx.restore(); } }
function spray(P, t) { const v = P.speed(t); if (v < 0.5 || !P.ch.root.visible) return; const f = scr(P.ch.legs.R.foot); const k = kAt(f); octx.save();
  for (let i = 0; i < 14; i++) { const ph = (t * 3 + rnd(i)) % 1; octx.globalAlpha = (1 - ph) * 0.6 * clamp(v / 4); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(f.x - (0.3 + ph * 1.2) * k, f.y - ph * (0.4 + rnd(i + 3) * 0.5) * k, (0.03 + 0.05 * ph) * k, 0, 7); octx.fill(); } octx.restore(); }
// the avalanche: a billowing powder wall drawn in 2D, front at x = -gap (skier at 0)
function avalanche(P, t, s, fade = 0) { if (t < D1 - 0.2) return; const gp = gapAt(P, t); const fx = -gp; const grow = ease(prog(t, D1 - 0.2, D1 + 0.6)); const al = 1 - fade;
  if (al <= 0) return; const ref = scrW(fx, groundY(fx), 0); const k = kAt(ref); if (ref.x < -6 * k) return;
  octx.save(); octx.globalAlpha = al;
  const pts = []; for (let i = 0; i < 70; i++) { const back = Math.pow(rnd(i), 0.7) * 14; const x = fx - back - 0.3; const hgt = (0.6 + rnd(i + 7) * 2.8) * Math.min(1, 0.4 + back / 3) * grow;
    const r = (0.5 + rnd(i + 3) * 0.9) * Math.min(1, 0.45 + back / 4) * grow; const ch = 0.15 * Math.sin(t * (2 + rnd(i + 9) * 3) + i);
    pts.push([x + ch, groundY(x) + hgt + ch, 0.6 - rnd(i + 11) * 2, r, i]); }
  pts.sort((a, b) => a[2] - b[2]);
  for (const [x, y, z, r, i] of pts) { const q = scrW(x, y, z); const rk = r * kAt(q); const gr = octx.createRadialGradient(q.x - rk * 0.3, q.y - rk * 0.4, rk * 0.1, q.x, q.y, rk);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#e6ecf5'); gr.addColorStop(1, i % 4 ? 'rgba(190,202,220,0.95)' : 'rgba(170,184,206,0.9)'); octx.fillStyle = gr; octx.beginPath(); octx.arc(q.x, q.y, rk, 0, 7); octx.fill(); }
  for (let i = 0; i < 40; i++) { const ph = (t * (0.6 + rnd(i) * 0.6) + rnd(i + 2)) % 1; const x = fx + ph * 2.2 - 0.6, y = groundY(fx) + rnd(i + 4) * 2.6 * grow + ph * 0.6; const q = scrW(x, y, 0.8);
    octx.globalAlpha = al * (1 - ph) * 0.7; octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(q.x, q.y, (0.03 + 0.05 * rnd(i + 6)) * kAt(q), 0, 7); octx.fill(); }
  octx.restore(); }
function mound(P, t) { const d = t - P.outT; if (d < 0.3) return; const q = scrW(0, groundY(0) + 0.1, 0); const k = kAt(q); octx.save(); octx.globalAlpha = clamp((d - 0.3) / 0.5);
  octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k; octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(q.x + 0.1 * k, q.y); octx.lineTo(q.x + 0.35 * k, q.y - 0.75 * k); octx.stroke();
  octx.strokeStyle = '#8a8e96'; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(q.x + 0.1 * k, q.y); octx.lineTo(q.x + 0.35 * k, q.y - 0.75 * k); octx.stroke();
  octx.fillStyle = '#eef2f8'; octx.beginPath(); octx.ellipse(q.x, q.y + 0.05 * k, 0.9 * k, 0.28 * k, -Math.atan(TS) * 0.8, Math.PI, 0); octx.fill(); octx.restore(); }
function snowfall(t, offY, hh, n) { octx.save(); octx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const ph = (t * (0.12 + rnd(i) * 0.1) + rnd(i + 9)) % 1; const x = ((rnd(i + 3) * W - t * 60 * (1 + rnd(i))) % W + W) % W, y = offY + hh * ph;
  octx.globalAlpha = 0.5 * Math.sin(ph * Math.PI); octx.beginPath(); octx.arc(x, y, 1.5 + 2 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); }

// ---------- render ----------
function setWorld(P, t) { ALL.forEach(Q => { Q.ch.root.visible = Q === P; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.025; key.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.5); rim.color.setHex(P.hex); }
function drawActors(P, t, s) { drawGear(P, t, false); spray(P, t); drawSticks([P.ch], null, t); drawGear(P, t, true); mound(P, t); }
function renderPanel(i, P, t, offY, hh) {
  MTS.forEach(m => m.visible = false); setWorld(P, t); const s = at(P.s, t); placeWorld(s); placeAll(P, t); const gp = gapAt(P, Math.min(t, P.outT));
  const mx = -1.0 - 0.5 * clamp(1 - gp / 8) * (t > D1 ? 1 : 0), my = groundY(mx) + 0.7;
  key.position.set(mx - 5, my + 9, 6); key.target.position.set(mx, my, 0); rim.intensity = 5; rim.position.set(-0.4, groundY(0) + 1.1, 1.2);
  ensureSize(hh); camera.fov = 28; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.12 * pulse(t, P.outT, 0.35) + (t > D1 ? 0.02 * clamp(1 - gp / 10) : 0); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, my + 0.5 + (rnd(kk + i + 3) - 0.5) * shk, 6.0); camera.lookAt(mx, my, 0);
  bloom.strength = 0.3; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  const tg = octx.createLinearGradient(0, offY, 0, offY + 190); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, offY, W, 190);
  snowfall(t, offY, hh, 30); drawActors(P, t, s); avalanche(P, t, s, P === HERO ? 0 : prog(t, P.outT + 1.2, P.outT + 3)); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P, t); const s = at(P.s, t); placeWorld(s); placeAll(P, t); const up = ease(prog(t, 25.2, 26.6));
  const mx = -1.2, my = groundY(mx) + 0.9; MTS.forEach(m => m.visible = true);
  key.position.set(mx - 5, my + 9, 6); key.target.position.set(mx, my, 0); rim.intensity = 8; rim.position.set(-0.5, groundY(0) + 1.4, 1.3);
  ensureSize(H); camera.fov = 50; camera.updateProjectionMatrix(); const shk = 0.08 * pulse(t, D2, 0.4) + 0.03 * clamp(1 - up); const kk = Math.floor(t * 60);
  const cx = lerp(-1.25, -0.35, up), cy = groundY(cx) + lerp(1.0, 0.75, up); camera.position.set(cx + (rnd(kk) - 0.5) * shk, cy + 0.3 + (rnd(kk + 3) - 0.5) * shk, lerp(8.0, 6.2, up)); camera.lookAt(cx, cy, 0);
  bloom.strength = 0.3; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; snowfall(t, 0, H, 70); drawActors(P, t, s); avalanche(P, t, s, prog(t, 25.4, 27));
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(t < D1 ? 'SAFE' : 'AVALANCHE', 180, t >= D1 ? true : null, prog(t, 0.3, 0.6), 1 + 0.2 * pulse(t, D1, 0.35), t < D1 ? 250 : 440);
      const caps = [[0.4, 4.8, 'FOUR SKIERS. ONE MOUNTAIN.', '#fff'], [5.1, 6.6, 'THEN THE MOUNTAIN MOVED.', RED], [6.8, 8.6, 'EGO STOPPED TO FILM IT.', '#d3a6ff'], [9.0, 10.4, 'BAD IDEA.', '#d3a6ff'], [10.6, 13.4, 'LAZINESS TOOK A BREAK.', '#ffb45a'],
        [13.7, 15.6, 'MOTIVATION WENT ALL IN...', '#8fcaff'], [15.8, 18.2, '...AND CRASHED.', '#8fcaff'], [18.5, 21.0, 'ONE IS STILL MOVING.', '#fff'], [21.2, 22.75, "IT'S GETTING CLOSER...", RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('TRAINED FOR THIS DAY.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['STEADY.', '#fff', 100]], 23.4, 24.2, t, 470); bigCaption([['READY.', '#fff', 100]], 24.35, 25.15, t, 470); bigCaption([['SAFE.', RED, 140]], 25.5, 26.95, t, 470); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego filmed it.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness took a break.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation crashed.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('PREPARED', 1, 0); octx.fillText('> MOTIVATED.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
