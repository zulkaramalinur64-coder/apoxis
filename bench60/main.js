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
// ================= THE NEW KID — benched, laughed at, 365 days of shots, buzzer beater. 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
const GX = 0, CX = 100;                 // gym, outdoor court
const RIM_Y = 2.1, RIM_DX = 3.0;       // rim x offset from each venue origin
const SPOT = 0.6;                        // EGO's shooting spot (offset)
const BALL_R = 0.12;

// ---------- poses (standing, facing +x unless turned) ----------
const POINT = { lean: -0.12, head: -0.15, L: [0.1, -0.1, 0.1], R: [-0.1, 0, 0.1], aL: [0.4, 0.3, 1.5, 0], aR: [1.45, 0.12, 0.05, 0] };
const SET = { lean: 0.05, head: -0.25, py: -0.08, L: [0.45, -0.85, 0.08], R: [0.45, -0.85, 0.08], aL: [2.0, 0.35, 1.5, 0], aR: [2.3, 0.1, 1.7, 0] };
const REL = { lean: -0.05, head: -0.3, L: [0.05, -0.1, 0.06], R: [-0.05, -0.2, 0.06], aL: [2.6, 0.3, 0.4, 0], aR: [2.95, 0.1, 0.15, 0] };
const LAUGH = (t) => ({ lean: -0.18 + 0.06 * Math.sin(t * 14), head: -0.45, L: [0.05, 0, 0.1], R: [-0.05, 0, 0.1], aL: [0.55, 0.35, 1.7, 0], aR: [0.55, 0.35, 1.7, 0] });
const SAD = { lean: 0.2, head: 0.6, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.1, 0.1, 0], aR: [0.05, 0.1, 0.1, 0] };
const SIT_B = { lean: 0.25, head: 0.35, L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12], aL: [0.7, 0.15, 0.6, 0], aR: [0.7, 0.15, 0.6, 0] };
const FLOOR_SIT = { lean: 0.7, head: 0.7, py: -0.32, L: [1.3, -2.0, 0.2], R: [1.3, -2.0, 0.2], aL: [1.0, 0.3, 1.2, 0], aR: [1.0, 0.3, 1.2, 0] };
const CLAP = (t) => { const c = 0.3 * Math.abs(Math.sin(t * 9)); return { lean: 0.02, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [1.2, 0.1 + c, 1.0, 0], aR: [1.2, 0.1 + c, 1.0, 0] }; };
const DEFEND = (t) => ({ lean: 0.1, head: -0.2, py: -0.06, L: [0.35, -0.7, 0.2], R: [0.35, -0.7, 0.2], aL: [2.6, 0.5, 0.2, 0], aR: [1.0, 0.9, 0.3, 0] });
const dribble = (t, ph, run = false) => { const p = gaitPose(ph, run); p.aR = [0.55, 0.15, 0.25 + 0.35 * Math.abs(Math.sin(t * 6.5)), 0]; p.lean = run ? 0.25 : 0.12; return p; };

// ---------- textures / materials ----------
const woodFloor = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c99058'; g.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#c38a52' : '#cf975f'; g.fillRect(0, i * 16, w, 15); g.fillStyle = 'rgba(80,40,10,.3)'; g.fillRect(0, i * 16 + 15, w, 1); g.fillRect((i * 151) % w, i * 16, 1, 16); }
  for (let i = 0; i < 9000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 10 + Math.random() * 20, 1); } });
woodFloor.wrapS = woodFloor.wrapT = THREE.RepeatWrapping; woodFloor.repeat.set(6, 4);
const asphalt = noiseTex('#2c2e33', 26000, 0.22); asphalt.repeat.set(10, 6);
const fenceTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#9aa0a8'; g.lineWidth = 3; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 32 + 256, 0); g.lineTo(i * 32, 256); g.stroke(); } }, true);
fenceTex.wrapS = fenceTex.wrapT = THREE.RepeatWrapping; fenceTex.repeat.set(10, 2);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#14161c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const on = Math.random() < 0.38; g.fillStyle = on ? (Math.random() < 0.5 ? '#ffd890' : '#ffe9c0') : '#1d2028'; g.fillRect(14 + x * 40, 14 + y * 31, 24, 19); } });
const hemi = new THREE.HemisphereLight(0xfff2e0, 0x2a2018, 0.6); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0dc, 1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xff2a3d, 5, 6, 1.5); scene.add(rim);
scene.fog.density = 0;
const lineM = std(0xcfcfcf, 0.7), orangeM = std(0xff6a1a, 0.4, 0.3, { emissive: 0x401000 }), whiteM = std(0xf2f2f2, 0.4), darkM = std(0x1c1e22, 0.5, 0.5);
function hoop(g, x0) { const rx = x0 + RIM_DX;
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 32), orangeM); r.rotation.x = Math.PI / 2; r.position.set(rx, RIM_Y, 0); g.add(r);
  box(0.05, 0.85, 1.15, whiteM, rx + 0.3, RIM_Y + 0.33, 0, g); box(0.055, 0.32, 0.45, std(0xff2a3d, 0.5), rx + 0.3, RIM_Y + 0.2, 0, g); box(0.06, 0.26, 0.36, whiteM, rx + 0.3, RIM_Y + 0.2, 0, g);
  box(0.12, RIM_Y + 0.5, 0.12, darkM, rx + 1.15, (RIM_Y + 0.5) / 2, -0.2, g); box(0.85, 0.08, 0.08, darkM, rx + 0.72, RIM_Y + 0.45, -0.1, g); box(0.15, 0.05, 0.05, orangeM, rx + 0.23, RIM_Y, 0, g); }
// gym
const gym = new THREE.Group(); scene.add(gym);
{ const g = gym; const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), std(0xffffff, 0.45, 0, { map: woodFloor })); fl.rotation.x = -Math.PI / 2; fl.position.set(GX + 2, 0, 1); fl.receiveShadow = true; g.add(fl);
  box(0.04, 0.005, 9, lineM, GX + SPOT - 0.2, 0.003, -0.5, g);
  const key3 = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.4), std(0xb02030, 0.6)); key3.rotation.x = -Math.PI / 2; key3.position.set(GX + RIM_DX - 0.4, 0.002, 0); g.add(key3);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), std(0x20283a, 0.95)); wl.position.set(GX + 2, 5, -6); g.add(wl);
  const seatM = std(0x2a3550, 0.7), stepM = std(0x161b26, 0.8);
  for (let r = 0; r < 6; r++) { box(26, 0.45, 0.6, stepM, GX + 2, 0.225 + r * 0.45, -3.2 - r * 0.6, g); box(26, 0.12, 0.35, seatM, GX + 2, 0.5 + r * 0.45, -3.1 - r * 0.6, g); }
  for (let i = 0; i < 7; i++) { const b = box(0.9, 1.2, 0.03, std([0xff2a3d, 0xf2f2f2, 0x2a6fd0][i % 3], 0.7), GX - 3 + i * 1.6, 5.6, -5.95, g); }
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.4), new THREE.MeshBasicMaterial({ color: 0xfff4e0 })); l.position.set(GX - 3 + i * 2.2, 7.2, -2); g.add(l); }
  // bench
  box(2.4, 0.06, 0.45, std(0x8a6a48, 0.6, 0, { map: woodTex }), GX - 0.8, 0.42, -1.3, g); for (const dx of [-1.0, 1.0]) box(0.05, 0.42, 0.4, darkM, GX - 0.8 + dx, 0.21, -1.3, g);
  hoop(g, GX); }
// outdoor court
const court = new THREE.Group(); scene.add(court);
{ const g = court; const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), std(0xffffff, 0.85, 0, { map: asphalt })); fl.rotation.x = -Math.PI / 2; fl.position.set(CX + 2, 0, 1); fl.receiveShadow = true; g.add(fl);
  box(0.04, 0.005, 9, lineM, CX + SPOT - 0.2, 0.003, -0.5, g);
  court.puddle = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), std(0x1a2438, 0.05, 0.6)); court.puddle.rotation.x = -Math.PI / 2; court.puddle.scale.set(1.6, 0.6, 1); court.puddle.position.set(CX + 2.2, 0.004, 0.8); g.add(court.puddle);
  const fM = new THREE.MeshStandardMaterial({ map: fenceTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.6 });
  const fe = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.2), fM); fe.position.set(CX + 2, 1.6, -3.2); g.add(fe);
  for (let i = 0; i < 9; i++) box(0.06, 3.3, 0.06, darkM, CX - 10 + i * 3, 1.65, -3.2, g); box(26, 0.05, 0.05, darkM, CX + 2, 3.2, -3.2, g);
  for (let i = 0; i < 10; i++) { const h = 6 + rnd(i + 3) * 10; const b = new THREE.Mesh(new THREE.BoxGeometry(4 + rnd(i) * 3, h, 3), new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.5, roughness: 0.9 }));
    b.position.set(CX - 14 + i * 4.2, h / 2, -18 - rnd(i + 5) * 6); g.add(b); }
  // street lamp
  box(0.08, 4.0, 0.08, darkM, CX - 0.4, 2.0, -2.6, g); box(0.9, 0.06, 0.08, darkM, CX - 0.0, 4.0, -2.6, g); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.25), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); hd.position.set(CX + 0.35, 3.95, -2.6); g.add(hd);
  court.lamp = new THREE.SpotLight(0xffd9a0, 60, 12, 0.75, 0.6, 1.4); court.lamp.position.set(CX + 0.35, 3.9, -2.4); court.lamp.target.position.set(CX + 1.8, 0, 0.3); court.lamp.castShadow = true; g.add(court.lamp, court.lamp.target);
  hoop(g, CX); }

// ---------- people ----------
const ego = makeChar(true); setBulk(ego, 0.15);
const mates = [0, 1, 2].map(() => { const c = makeChar(false); setBulk(c, 0.2); return c; });
const coach = makeChar(false); setBulk(coach, 0.3); coach.fat = 0.2;
const def = makeChar(false); setBulk(def, 0.25);
const ALLC = [ego, ...mates, coach, def];
let SAY = [];
function stand(ch, pose, x, y = 0.02, fwd = [1, 0, 0]) { applyPose(ch, pose); standAt(ch, [x, y, 0], fwd); }
function sitAt(ch, pose, x, z) { applyPose(ch, pose); orient(ch, [1, 0, 0.6]); pelvisAt(ch, [x, 0.55, z]); }
// ---------- ball ----------
const RIMP = v => [v + RIM_DX, RIM_Y];
// shot path: release from hand [x,y] at t0, flight T, result 'make' | 'miss' | 'air'
function shotPath(t, t0, F, venue, res, T = 0.75) {
  const R = RIMP(venue); const u = (t - t0) / T;
  const tgt = res === 'make' ? [R[0], R[1] + 0.02] : res === 'miss' ? [R[0] - 0.16, R[1] + 0.06] : [R[0] - 0.55, R[1] - 0.5];
  const apex = Math.max(F[1], tgt[1]) + 1.0;
  if (u <= 1) { const x = lerp(F[0], tgt[0], u); const y = (1 - u) * (1 - u) * F[1] + 2 * (1 - u) * u * (2 * apex - (F[1] + tgt[1]) / 2) + u * u * tgt[1]; return { x, y, net: 0 }; }
  const d = (t - t0) - T;
  if (res === 'make') { if (d < 0.25) return { x: R[0] + 0.03 * d, y: R[1] - 0.45 * (d / 0.25), net: 1 - d / 0.25 }; const e = d - 0.25; const y = Math.max(BALL_R, R[1] - 0.45 - 4.9 * e * e - 1.5 * e); if (y > BALL_R) return { x: R[0] + 0.1 + 0.3 * e, y, net: 0 };
    const e2 = e - 0.35; return { x: R[0] + 0.2 + 0.8 * e2, y: BALL_R + Math.abs(Math.sin(e2 * 6)) * 0.6 * Math.exp(-e2 * 2), net: 0 }; }
  if (res === 'miss') { const x = tgt[0] - 1.2 * d, y = tgt[1] + 2.2 * d - 4.9 * d * d; if (y > BALL_R) return { x, y, net: 0, clank: d < 0.05 };
    const e = d - 0.67; return { x: tgt[0] - 1.2 * 0.67 - 0.6 * e, y: BALL_R + Math.abs(Math.sin(e * 6)) * 0.6 * Math.exp(-e * 2), net: 0 }; }
  const x = tgt[0] + 0.4 * d, y = tgt[1] - 2.0 * d - 4.9 * d * d; if (y > BALL_R) return { x, y, net: 0 }; const e = d - 0.4; return { x: tgt[0] + 0.16 + 0.5 * e, y: BALL_R + Math.abs(Math.sin(e * 6)) * 0.7 * Math.exp(-e * 2), net: 0 };
}
function drawBall(x, y, z, spin = 0) { const q = scrW(x, y, z); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); const r = BALL_R * k;
  octx.save(); octx.translate(q.x, q.y); octx.rotate(spin); octx.fillStyle = '#ff7a1f'; octx.strokeStyle = DARK; octx.lineWidth = Math.max(3, r * 0.14); octx.beginPath(); octx.arc(0, 0, r, 0, 7); octx.fill(); octx.stroke();
  octx.lineWidth = Math.max(2, r * 0.08); octx.beginPath(); octx.moveTo(-r, 0); octx.lineTo(r, 0); octx.moveTo(0, -r); octx.lineTo(0, r); octx.stroke(); octx.beginPath(); octx.arc(-r * 1.3, 0, r * 0.9, -0.8, 0.8); octx.stroke(); octx.beginPath(); octx.arc(r * 1.3, 0, r * 0.9, Math.PI - 0.8, Math.PI + 0.8); octx.stroke();
  octx.fillStyle = 'rgba(255,255,255,.25)'; octx.beginPath(); octx.arc(-r * 0.35, -r * 0.35, r * 0.3, 0, 7); octx.fill(); octx.restore(); }
function drawNet(venue, t, swish) { const R = RIMP(venue); octx.save(); octx.strokeStyle = 'rgba(245,245,245,.9)'; octx.lineWidth = 2.5;
  const n = 7, top = [], bot = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; const xr = Math.cos(a) * 0.17; top.push(scrW(R[0] + xr, RIM_Y, Math.sin(a) * 0.17)); const sw = swish * 0.1 * Math.sin(t * 30 + i); bot.push(scrW(R[0] + xr * 0.55 + sw, RIM_Y - 0.4 + 0.12 * swish, Math.sin(a) * 0.1)); }
  octx.beginPath(); for (let i = 0; i <= n; i++) { octx.moveTo(top[i].x, top[i].y); octx.lineTo(bot[Math.min(n, i + 1)].x, bot[Math.min(n, i + 1)].y); octx.moveTo(top[i].x, top[i].y); octx.lineTo(bot[Math.max(0, i - 1)].x, bot[Math.max(0, i - 1)].y); }
  for (let j = 1; j < 3; j++) { for (let i = 0; i <= n; i++) { const p = { x: lerp(top[i].x, bot[i].x, j / 3), y: lerp(top[i].y, bot[i].y, j / 3) }; i ? octx.lineTo(p.x, p.y) : octx.moveTo(p.x, p.y); } } octx.stroke(); octx.restore(); }

// ---------- montage shooting loop ----------
const shotCount = t => Math.round(50000 * Math.pow(prog(t, 12, 43), 1.6));
const pct = t => Math.round(lerp(12, 89, Math.pow(prog(t, 12, 41), 0.8)));
function cycleAt(t) { // returns {c0 (cycle start), P, res}
  const P = t < 24 ? 1.3 : 1.0; const base = t < 24 ? 12.2 : 24.0; const k = Math.floor((t - base) / P); const c0 = base + k * P; const p = lerp(0.15, 0.9, prog(c0, 12, 36));
  return { c0, P, k, res: rnd(k * 3.7 + (t < 24 ? 1 : 2)) < p ? 'make' : 'miss' }; }

// ---------- scene state ----------
function state(t) {
  SAY = []; ALLC.forEach(c => { c.root.visible = false; c.grey = 0; c.tag = null; }); ego.red = t >= D1; ego.glowCol = t < D1 ? 'rgba(180,110,255,0.6)' : 'rgba(255,55,70,0.65)'; ego.glowK = t >= D2 ? 0.75 : 0.45;
  def.grey = 0.75; coach.glowK = 0.2; mates.forEach(m => { m.glowK = 0.25; m.glowCol = 'rgba(255,255,255,0.25)'; });
  const S = { venue: GX, balls: [], cam: null, net: 0 };
  const show = (...cs) => cs.forEach(c => c.root.visible = true);
  if (t < D1 || t >= D2) {
    S.world = gym;
    if (t < D1) { show(ego, ...mates);
      // teammates practising
      mates.forEach((m, i) => { const x = GX + 1.4 + i * 0.6 + 0.25 * Math.sin(t * 1.2 + i * 2); const ph = t * 5 + i; let p = dribble(t + i, ph); let fwd = [i % 2 ? -1 : 1, 0, 0.2];
        if (t > 4.6 && t < 7.4 && i === 0) { p = POINT; fwd = [-1, 0, 0.3]; }
        if (t > 8.75 && t < 11.0) { p = LAUGH(t + i); fwd = [-1, 0, 0.4]; } stand(m, p, x, 0.02, fwd);
        if (!(t > 4.6 && t < 11) || i > 0) { const h = new THREE.Vector3(); m.root.updateMatrixWorld(true); m.arms.R.hand.getWorldPosition(h); S.balls.push([h.x, BALL_R + Math.abs(Math.sin((t + i) * 6.5)) * (h.y - BALL_R - 0.05), h.z + 0.05, t * 3]); } });
      if (t > 8.75 && t < 11) { SAY.push([mates[0], 'AIRBALL!', '#fff', prog(t, 8.8, 8.95)]); SAY.push([mates[2], 'HAHA', '#fff', prog(t, 9.0, 9.15)]); }
      if (t > 4.6 && t < 7.4) SAY.push([mates[0], 'SIT DOWN, NEW KID.', '#fff', prog(t, 4.7, 4.85) * (1 - prog(t, 7.2, 7.4))]);
      // EGO
      if (t < 3.8) { sitAt(ego, breathe(SIT_B, t), GX - 0.6, -1.3); }
      else if (t < 7.6) { const u = ease(prog(t, 3.8, 4.3)); applyPose(ego, mixPose(SIT_B, t < 7.4 ? { ...STAND, head: -0.1 } : SAD, u)); standAt(ego, [GX - 0.6 + 0.4 * u, 0.02, lerp(-1.3, -0.2, u)], [1, 0, 0]);
        if (t > 4.0 && t < 4.6) SAY.push([ego, 'CAN I PLAY?', '#e3c6ff', prog(t, 4.0, 4.1) * (1 - prog(t, 4.5, 4.6))]); }
      else { const x = GX + SPOT; const ts = 8.0;
        const p = t < ts - 0.3 ? STAND : t < ts ? mixPose(STAND, SET, prog(t, ts - 0.3, ts)) : t < ts + 0.3 ? mixPose(SET, REL, prog(t, ts, ts + 0.15)) : t < 10.4 ? mixPose(REL, SAD, ease(prog(t, ts + 0.6, ts + 1.2))) : SAD;
        stand(ego, p, lerp(GX - 0.2, x, ease(prog(t, 7.4, 7.8))), 0.02 + (t > ts && t < ts + 0.45 ? 0.25 * Math.sin(Math.PI * (t - ts) / 0.45) : 0));
        if (t < ts) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); S.balls.push([h.x + 0.08, h.y + 0.08, h.z, 0]); }
        else { const b = shotPath(t, ts, [x + 0.15, 1.75], GX, 'air', 0.8); S.balls.push([b.x, b.y, 0, t * 6]); }
        // ball thrown back -> bonk
        if (t > 10.3 && t < 10.75) { const u = prog(t, 10.3, 10.75); S.balls.pop(); S.balls.push([lerp(GX + 1.8, x + 0.05, u), 1.0 + 1.0 * u - 0.5 * u * u + 0.2, 0.1, t * 10]); }
        if (t > 10.75) { const u = prog(t, 10.75, 11.8); S.balls.pop(); S.balls.push([x - 0.4 - 0.8 * u, BALL_R + Math.abs(Math.sin(u * 8)) * 0.5 * (1 - u), 0.2, t * 5]); S.bonk = prog(t, 10.75, 10.85) * (1 - prog(t, 11.5, 11.8)); ego.grey = prog(t, 10.9, 11.3); } }
      const cams = [[0, [GX + 0.5, 1.2, 6.4], [GX + 0.5, 0.95, 0], 44], [7.4, [GX + 1.8, 1.5, 6.6], [GX + 1.8, 1.35, 0], 48], [10.3, [GX + 1.1, 1.1, 4.6], [GX + 1.1, 0.85, 0], 44]];
      S.cam = camKeys(cams, t, 0.5);
    } else { // ---- final game ----
      show(ego, ...mates, coach, def); S.crowd = 1;
      const x = GX + SPOT;
      sitAt(mates[1], breathe(SIT_B, t), GX - 0.1, -1.3); stand(coach, t < 45.6 ? (t > 44.4 ? POINT : breathe(STAND, t)) : breathe(STAND, t), GX + 0.35, 0.02, [-1, 0, 0.5]);
      if (t > 44.5 && t < 45.6) SAY.push([coach, 'YOU. GO.', '#fff', prog(t, 44.55, 44.7) * (1 - prog(t, 45.4, 45.6))]);
      stand(mates[0], t < 46.6 ? dribble(t, t * 5) : t < 47.0 ? POINT : breathe(STAND, t), GX + 2.3, 0.02, [-1, 0, 0]); stand(mates[2], breathe(STAND, t), GX + 2.7, 0.02, [-1, 0, 0.3]);
      // EGO: bench -> court -> shot
      const tc = 46.6, ts = 47.65, T = 2.5;
      if (t < 45.3) sitAt(ego, breathe(SIT_B, t), GX - 0.6, -1.3);
      else if (t < tc) { const u = ease(prog(t, 45.3, 46.3)); applyPose(ego, gaitPose(t * 9, true)); standAt(ego, [lerp(GX - 0.6, x, u), 0.02, lerp(-1.3, 0, u)], [1, 0, -0.3 * (1 - u)]); }
      else { const p = t < ts - 0.35 ? dribble(t, t * 4) : t < ts ? mixPose(STAND, SET, prog(t, ts - 0.35, ts)) : t < ts + 0.4 ? mixPose(SET, REL, prog(t, ts, ts + 0.15)) : t < 50.2 ? REL : breathe(VICTORY, t);
        const jy = t > ts && t < ts + 0.55 ? 0.3 * Math.sin(Math.PI * (t - ts) / 0.55) : 0; stand(ego, p, x, 0.02 + jy); }
      stand(def, t < ts ? DEFEND(t) : { ...DEFEND(t), aL: [2.9, 0.3, 0.1, 0] }, x + 0.75, 0.02 + (t > ts + 0.05 && t < ts + 0.6 ? 0.28 * Math.sin(Math.PI * (t - ts - 0.05) / 0.55) : 0), [-1, 0, 0]);
      // ball: dribble by mate -> pass -> EGO -> shot (slow motion flight)
      if (t < 46.2) { const h = new THREE.Vector3(); mates[0].root.updateMatrixWorld(true); mates[0].arms.R.hand.getWorldPosition(h); S.balls.push([h.x, BALL_R + Math.abs(Math.sin(t * 6.5)) * (h.y - BALL_R - 0.05), 0.05, t * 3]); }
      else if (t < tc) { const u = prog(t, 46.2, tc); S.balls.push([lerp(GX + 2.1, x + 0.2, u), 1.0 + 0.3 * Math.sin(Math.PI * u), 0.05, t * 8]); }
      else if (t < ts) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); const dr = t < ts - 0.35; S.balls.push([h.x + 0.06, dr ? BALL_R + Math.abs(Math.sin(t * 6.5)) * (h.y - BALL_R - 0.05) : h.y + 0.08, 0.05, t * 3]); }
      else { const b = shotPath(t, ts, [x + 0.12, 2.05], GX, 'make', T); S.balls.push([b.x, b.y, 0, t * 4]); S.net = b.net; }
      if (t > 50.3) { mates.forEach((m, i) => { if (i === 1) return; stand(m, breathe(VICTORY, t + i), GX + 1.3 + i * 0.45, 0.02 + 0.15 * Math.abs(Math.sin(t * 5 + i)), [-1, 0, 0.3]); }); sitAt(mates[1], CLAP(t), GX - 0.1, -1.3); stand(coach, CLAP(t), GX + 0.35, 0.02, [-1, 0, 0.5]); }
      const cams = [[44, [GX - 0.2, 1.1, 4.4], [GX - 0.2, 0.9, 0], 44], [45.3, [GX + 1.0, 1.3, 5.8], [GX + 1.0, 1.1, 0], 46], [47.4, [GX + 1.8, 1.5, 6.8], [GX + 1.8, 1.4, 0], 48], [50.4, [GX + 1.0, 1.2, 5.0], [GX + 1.0, 1.0, 0], 46]];
      S.cam = camKeys(cams, t, 0.6); S.ts = ts; S.T = T;
    }
  } else { // ---- outdoor montage ----
    S.world = court; S.venue = CX; show(ego); const x = CX + SPOT;
    if (t < 36 && !(t > 30.5 && t < 32.5)) { const C = cycleAt(t); const u = t - C.c0, ts = 0.45;
      const p = u < 0.3 ? STAND : u < ts ? mixPose(STAND, SET, prog(u, 0.3, ts)) : u < ts + 0.3 ? mixPose(SET, REL, prog(u, ts, ts + 0.12)) : mixPose(REL, STAND, prog(u, ts + 0.45, C.P));
      stand(ego, p, x, 0.02 + (u > ts && u < ts + 0.4 ? 0.22 * Math.sin(Math.PI * (u - ts) / 0.4) : 0));
      if (u < 0.3) { const v = u / 0.3; S.balls.push([lerp(CX + 2.9, x + 0.1, v), BALL_R + Math.abs(Math.sin(v * Math.PI * 2)) * 0.6 + v * 0.8, 0.05, t * 6]); }
      else if (u < ts) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); S.balls.push([h.x + 0.06, h.y + 0.08, 0.05, 0]); }
      else { const b = shotPath(t, C.c0 + ts, [x + 0.12, 1.9], CX, C.res, 0.62); S.balls.push([b.x, b.y, 0, t * 6]); S.net = b.net; }
    } else if (t <= 32.5 && t >= 30.5) { // dribble drill
      const ph = t * 8; const p = dribble(t, ph, true); p.aL = [0.55, 0.15, 0.25 + 0.35 * Math.abs(Math.cos(t * 6.5)), 0]; stand(ego, p, x + 0.6 + 0.5 * Math.sin(t * 2.2), 0.02, [Math.cos(t * 2.2) > 0 ? 1 : -1, 0, 0.2]);
      const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms[Math.sin(t * 6.5) > 0 ? 'R' : 'L'].hand.getWorldPosition(h); S.balls.push([h.x, BALL_R + Math.abs(Math.sin(t * 13)) * (h.y - BALL_R - 0.05), h.z + 0.05, t * 5]);
    } else if (t < 41) { // low point: misses, sits in the rain, gets up, swish
      if (t < 36.9) { const u = t - 36.0; const p = u < 0.2 ? SET : mixPose(SET, REL, prog(u, 0.2, 0.32)); stand(ego, p, x, 0.02); const b = shotPath(t, 36.2, [x + 0.12, 1.9], CX, 'miss', 0.62); S.balls.push([b.x, b.y, 0, t * 6]); }
      else if (t < 39.3) { const u = ease(prog(t, 36.9, 37.5)); applyPose(ego, mixPose(SAD, FLOOR_SIT, u)); standAt(ego, [x, 0.02, 0], [1, 0, 0.3 * u]); S.balls.push([x - 1.2, BALL_R, 0.4, 0]); if (t > 37.6) SAY.push([ego, '...', '#fff', prog(t, 37.6, 37.8) * (1 - prog(t, 39.0, 39.2))]); }
      else { const u = t - 39.3; const p = u < 0.6 ? mixPose(FLOOR_SIT, STAND, ease(u / 0.6)) : u < 0.9 ? mixPose(STAND, SET, prog(u, 0.6, 0.9)) : u < 1.2 ? mixPose(SET, REL, prog(u, 0.9, 1.02)) : REL; stand(ego, p, x, 0.02);
        if (u < 0.9) { const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.R.hand.getWorldPosition(h); S.balls.push([u < 0.6 ? lerp(x - 1.2, h.x, u / 0.6) : h.x + 0.06, u < 0.6 ? lerp(BALL_R, h.y, u / 0.6) : h.y + 0.08, 0.05, 0]); }
        else { const b = shotPath(t, 40.2, [x + 0.12, 1.9], CX, 'make', 0.62); S.balls.push([b.x, b.y, 0, t * 6]); S.net = b.net; } }
    } else { const u = ease(prog(t, 41.3, 43.5)); applyPose(ego, u > 0 ? gaitPose(t * 6, false) : breathe(STAND, t)); standAt(ego, [x - 1.6 * u, 0.02, 0], [u > 0 ? -1 : 1, 0, 0]);
      const h = new THREE.Vector3(); ego.root.updateMatrixWorld(true); ego.arms.L.hand.getWorldPosition(h); S.balls.push([h.x, h.y + 0.05, h.z + 0.08, 0]); }
    S.cam = { cp: [CX + 1.6, 1.4, 6.6], look: [CX + 1.6, 1.3, 0], fov: 48 };
    if (t > 36.9 && t < 39.3) S.cam = { cp: [x + 0.2, 1.1, 4.2], look: [x + 0.2, 0.7, 0], fov: 46 };
  }
  return S;
}
function camKeys(keys, t, dur) { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; const k = keys[i]; if (i === 0) return { cp: k[1], look: k[2], fov: k[3] };
  const p = keys[i - 1], u = ease(prog(t, k[0], k[0] + dur)); return { cp: lerp3(p[1], k[1], u), look: lerp3(p[2], k[2], u), fov: lerp(p[3], k[3], u) }; }

// ---------- 2D overlays ----------
function crowd(t, on, cheer) { if (!on) return; octx.save(); for (let r = 0; r < 6; r++) for (let i = 0; i < 26; i++) { const x = GX - 8 + i * 0.85 + (r % 2) * 0.4 + 0.15 * rnd(i + r * 31); const jump = cheer * Math.abs(Math.sin(t * 7 + i * 1.3 + r)) * 0.12;
  const q = scrW(x, 0.95 + r * 0.45 + jump, -3.25 - r * 0.6); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); const c = ['#3a4a6a', '#6a3a4a', '#4a5a3a', '#5a4a6a', '#2a3a5a'][(i + r) % 5];
  octx.fillStyle = c; octx.beginPath(); octx.ellipse(q.x, q.y + 0.12 * k, 0.17 * k, 0.12 * k, 0, Math.PI, 0); octx.fill(); octx.fillStyle = '#d8d2c8'; octx.beginPath(); octx.arc(q.x, q.y - 0.04 * k, 0.085 * k, 0, 7); octx.fill();
  if (cheer > 0.5 && (i + r) % 3 === 0) { octx.strokeStyle = '#d8d2c8'; octx.lineWidth = 0.04 * k; octx.beginPath(); octx.moveTo(q.x - 0.12 * k, q.y + 0.05 * k); octx.lineTo(q.x - 0.2 * k, q.y - 0.2 * k - jump * k); octx.moveTo(q.x + 0.12 * k, q.y + 0.05 * k); octx.lineTo(q.x + 0.2 * k, q.y - 0.2 * k - jump * k); octx.stroke(); }
  if (rnd(i * 7 + r + Math.floor(t * 8)) > 0.985) { octx.fillStyle = 'rgba(255,255,255,.9)'; octx.beginPath(); octx.arc(q.x, q.y, 0.06 * k, 0, 7); octx.fill(); } } octx.restore(); }
function rain(t, a) { if (a <= 0) return; octx.save(); octx.globalAlpha = 0.35 * a; octx.strokeStyle = '#b8c8e0'; octx.lineWidth = 2; octx.beginPath(); for (let i = 0; i < 160; i++) { const x = rnd(i) * W * 1.2 - 60 + ((t * 400) % 60), y = (rnd(i + 3) * H + t * 2200) % H; octx.moveTo(x, y); octx.lineTo(x - 12, y + 46); } octx.stroke(); octx.restore(); }
function snow(t, a) { if (a <= 0) return; octx.save(); octx.fillStyle = '#fff'; for (let i = 0; i < 110; i++) { const x = (rnd(i) * W + 40 * Math.sin(t + i)) % W, y = (rnd(i + 3) * H + t * 160 * (0.6 + rnd(i + 5))) % H; octx.globalAlpha = 0.7 * a; octx.beginPath(); octx.arc(x, y, 2 + 3 * rnd(i + 7), 0, 7); octx.fill(); } octx.restore(); }
function confetti(t, t0) { const d = t - t0; if (d < 0) return; octx.save(); for (let i = 0; i < 120; i++) { const x = rnd(i) * W + 60 * Math.sin(d * 2 + i), y = -60 + (d * (300 + 300 * rnd(i + 2)) + rnd(i + 4) * 300) % (H + 100); octx.fillStyle = [RED, '#fff', '#ffc23a'][i % 3];
  octx.save(); octx.translate(x, y); octx.rotate(d * 5 + i); octx.fillRect(-7, -3, 14, 6); octx.restore(); } octx.restore(); }
function drawSay() { if (CLEAN) return; for (const [ch, s, col, a] of SAY) { if (a <= 0 || !ch.root.visible) continue; const q = scr(ch.neck, 0, 0.2, 0); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
  text(s, clamp(q.x, 230, W - 230), q.y - 0.32 * k, 38, 900, col, 3, a, 'center', 'rgba(0,0,0,.9)'); } }
function bonkFx(S) { if (!S.bonk) return; const q = scr(ego.neck, 0, 0.3, 0); octx.save(); octx.globalAlpha = S.bonk; octx.fillStyle = '#ffd23a'; octx.strokeStyle = DARK; octx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const a = curT * 4 + i * Math.PI / 2; const x = q.x + Math.cos(a) * 70, y = q.y - 40 + Math.sin(a) * 18; octx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 7 : 16, b = j * Math.PI / 5 - Math.PI / 2; octx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } octx.closePath(); octx.fill(); octx.stroke(); } octx.restore(); }
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null)); octx.restore(); }
function scoreboard(t, y, ts, T) { const fin = t >= 50.2; const left = clamp(3 - 3 * prog(t, ts, ts + T * 0.8), 0, 3); const clk = left > 0 ? `0:0${Math.ceil(left)}` : '0:00';
  octx.save(); octx.translate(W / 2, y); octx.fillStyle = 'rgba(8,8,10,.92)'; octx.strokeStyle = 'rgba(255,255,255,.3)'; octx.lineWidth = 3; octx.beginPath(); octx.roundRect(-330, -70, 660, 140, 22); octx.fill(); octx.stroke(); octx.restore();
  text('HOME', W / 2 - 230, y - 32, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'center'); text('AWAY', W / 2 + 230, y - 32, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'center');
  const hs = fin ? 71 : 68, s = fin ? lerp(1.6, 1, easeOut(prog(t, 50.2, 50.5))) : 1; octx.save(); octx.translate(W / 2 - 230, y + 22); octx.scale(s, s); text(String(hs), 0, 0, 64, 900, fin ? RED : '#fff', 0, 1, 'center', fin ? 'rgba(255,42,61,.9)' : null); octx.restore();
  text('70', W / 2 + 230, y + 22, 64, 900, '#fff', 0, 1, 'center'); text(clk, W / 2, y + 10, 70, 900, left < 1.01 ? RED : '#ffd23a', 2, 1, 'center', left < 1.01 ? 'rgba(255,42,61,.8)' : null); }

// ---------- render ----------
let curT = 0;
window.renderFrame = function (t) {
  curT = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < CARD) {
    const S = state(t); gym.visible = S.world === gym; court.visible = S.world === court;
    if (S.world === gym) { const game = t >= D2; scene.background = new THREE.Color(game ? 0x161c2a : 0x10141e); hemi.intensity = game ? 0.85 : 0.5; key.intensity = game ? 2.2 : 1.3; key.color.setHex(0xfff0dc); }
    else { scene.background = new THREE.Color(t > 41 ? 0x2a1418 : 0x0a0e1a); hemi.intensity = 0.22; key.intensity = 0.3; key.color.setHex(0x8fa8ff); court.lamp.intensity = 60;
      court.puddle.visible = false; }
    rim.intensity = t >= D1 ? 6 : 2; const ep = new THREE.Vector3(); ego.root.getWorldPosition(ep); rim.position.set(ep.x - 0.6, 1.4, 1.0);
    const shk = 0.06 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.35) + 0.08 * pulse(t, 50.2, 0.35) + 0.04 * pulse(t, 10.75, 0.2); const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = S.cam.fov; camera.updateProjectionMatrix(); camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
    key.position.set(S.cam.look[0] - 3, 8, 4); key.target.position.set(S.cam.look[0], 0, 0);
    bloom.strength = 0.55; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    if (S.crowd) crowd(t, 1, prog(t, 50.2, 50.4));
    drawSticks(ALLC, null, t); S.balls.forEach(b => drawBall(...b)); drawNet(S.venue, t, S.net); bonkFx(S); drawSay();
    if (S.world === court) { rain(t, (t > 24 && t < 30 ? 1 : 0) + (t > 36 && t < 41 ? 1 : 0)); snow(t, t > 30 && t < 36 ? 1 : 0); }
    if (t > 50.2) confetti(t, 50.2);
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    // ---- text ----
    if (S.world === court) { const g2 = octx.createLinearGradient(0, 0, 0, 760); g2.addColorStop(0, 'rgba(0,0,0,.85)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = g2; octx.fillRect(0, 0, W, 760); }
    if (!CLEAN) { const hy = TT ? 230 : 190;
      if (t < D1) { pill('THE NEW KID', hy, null, prog(t, 0.2, 0.5), 1, 440);
        const caps = [[0.5, 3.9, 'DAY 1 ON THE TEAM.'], [4.0, 7.4, 'NOBODY PASSED HIM THE BALL.'], [7.6, 10.3, 'SO HE TOOK A SHOT.'], [10.4, 11.9, 'THEY NEVER LET HIM FORGET IT.']];
        for (const [a, b, s] of caps) text(s, W / 2, hy + 100, 34, 800, '#fff', 5, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center'); }
      else if (t < D2) { const day = Math.max(1, Math.round(365 * Math.pow(prog(t, 12, 43.5), 1.15)));
        pill(`DAY ${day}`, hy, true, 1, 1 + 0.1 * pulse(t, D1, 0.3), 330, 56);
        if (t < 41) { text('SHOTS', W / 2, hy + 120, 28, 800, 'rgba(255,255,255,.75)', 8, 1, 'center'); text(shotCount(t).toLocaleString('en-US'), W / 2, hy + 205, 110, 900, '#fff', 2, 1, 'center', 'rgba(255,42,61,.7)');
          text(`MADE ${pct(t)}%`, W / 2, hy + 290, 34, 800, pct(t) > 70 ? RED : 'rgba(255,255,255,.8)', 5, 1, 'center'); }
        const subs = [[12.3, 16.5, 'EVERY NIGHT. ALONE.'], [16.6, 23.8, 'MISS. AGAIN. MISS. AGAIN.'], [24.1, 29.9, 'RAIN.'], [30.1, 35.9, 'SNOW.'], [37.0, 39.2, 'HE ALMOST QUIT.'], [39.4, 40.9, 'ALMOST.'], [41.2, 43.7, 'FINAL GAME.']];
        for (const [a, b, s] of subs) text(s, W / 2, t < 41 ? 1350 : hy + 120, s === 'FINAL GAME.' ? 64 : 48, 900, s === 'FINAL GAME.' || s === 'ALMOST.' ? RED : '#fff', 3, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', s === 'FINAL GAME.' ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.8)'); }
      else { if (t < 50.4) scoreboard(t, hy + 60, 47.65, 2.5); else scoreboard(t, hy + 60, 47.65, 2.5);
        bigCaption([['BUZZER', '#fff', 110], ['BEATER.', RED, 120]], 50.4, 52.9, t, 560);
        bigCaption([['THEY STOPPED', '#fff', 86], ['LAUGHING.', RED, 100]], 53.0, 55.85, t, 560); }
    }
    if (t >= D1 && t < D2) { const bu = prog(t, 41.0, 43.78) * (t < 43.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 1000 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); } }
    if (t > 47.9 && t < 50.2) { overlay('#000', 0.15); }
    overlay('#fff', 0.7 * pulse(t, D1, 0.25) + 0.8 * pulse(t, D2, 0.3) + 0.6 * pulse(t, 50.2, 0.2)); overlay(RED, 0.35 * pulse(t, 49.65, 0.3));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('Day 1: the bench.', W / 2, 760 - 20 * (1 - a1), 58, 700, '#f2f2f2', 1, a1);
    text('Day 365: the last shot.', W / 2, 845 - 20 * (1 - a1), 58, 700, '#9a9ca2', 1, prog(t, CARD + 0.4, CARD + 0.7));
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = RED; octx.fillText('THE BENCH', 1, 0); octx.fillText('MADE HIM.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
