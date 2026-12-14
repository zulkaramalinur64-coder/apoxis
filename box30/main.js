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
// ================= SAME STREET. DIFFERENT MAN. — bullied -> 1 year of boxing, 30 s =================
const D1 = 5, D2 = 23;
const GX = 80;                 // gym lives far down the x axis; the street is at the origin
const PUNCH_GOAL = 100000;

// ---------- poses (characters face +x unless oriented otherwise) ----------
const GUARD = { lean: 0.12, head: 0.12, py: -0.05, L: [0.35, -0.4, 0.12], R: [-0.25, -0.3, 0.12], aL: [0.75, 0.22, 2.15, 0], aR: [0.55, 0.28, 2.3, 0] };
const JAB = { aL: [1.55, 0.08, 0.05, 0] }, CROSS = { aR: [1.55, -0.05, 0.05, 0] };
const SHOVE = { lean: 0.28, head: 0.05, L: [0.4, -0.2, 0.1], R: [-0.35, -0.1, 0.1], aL: [1.45, 0.15, 0.1, 0], aR: [1.45, 0.15, 0.1, 0] };
const POINT = { lean: -0.1, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.45, 0.3, 1.55, 0], aR: [1.45, 0.12, 0.05, 0] };
const LAUGHB = { lean: -0.2, head: -0.35, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.5, 1.4, 0], aR: [0.3, 0.5, 1.4, 0] };
const BELLY = { lean: 0.28, head: 0.25, L: [0.12, -0.2, 0.08], R: [0.12, -0.2, 0.08], aL: [0.5, 0.3, 1.55, 0], aR: [0.5, 0.3, 1.55, 0] };
const FILM = { lean: -0.05, head: 0.05, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.3, 1.5, 0], aR: [1.25, 0.05, 0.85, 0] };
const LIFT = { lean: -0.12, head: -0.15, L: [0, 0, 0.12], R: [0, 0, 0.12], aL: [2.6, 0.2, 0.5, 0], aR: [2.6, 0.2, 0.5, 0] };
const THROW = { lean: 0.3, head: 0.1, L: [0.35, -0.2, 0.12], R: [-0.3, -0.1, 0.12], aL: [1.3, 0.2, 0.1, 0], aR: [1.3, 0.2, 0.1, 0] };
const SIT_G = { lean: 0.15, head: 0.25, py: -0.4, L: [1.45, -0.6, 0.18], R: [1.3, -0.25, 0.12], aL: [-0.35, 0.25, 0.2, 0], aR: [-0.4, 0.3, 0.2, 0] };
const SIT_HEAD = { ...SIT_G, lean: 0.4, head: 0.55 };
const KNEEL = { lean: 0.35, head: 0.5, py: -0.33, L: [1.35, -1.5, 0.15], R: [-0.15, -1.55, 0.12], aL: [0.45, 0.2, 0.9, 0], aR: [0.2, 0.25, 0.3, 0] };
const WIND = { lean: -0.1, head: 0.05, L: [0.35, -0.25, 0.12], R: [-0.3, -0.15, 0.12], aL: [0.6, 0.3, 1.2, 0], aR: [-0.5, 0.9, 1.4, 0] };
const SWING = { lean: 0.35, head: 0.1, L: [0.45, -0.3, 0.12], R: [-0.35, -0.1, 0.12], aL: [0.3, 0.3, 1.0, 0], aR: [1.5, 0.55, 0.35, 0] };
const SLIP = { ...GUARD, lean: 0.5, head: 0.25, py: -0.2, L: [0.75, -1.1, 0.14], R: [-0.1, -0.9, 0.12] };
const HANDS_UP = { lean: -0.18, head: 0.05, L: [-0.1, -0.05, 0.12], R: [0.12, -0.1, 0.12], aL: [0.25, 1.4, 0, 1.6], aR: [0.25, 1.4, 0, 1.6] };
const ROPE = { lean: 0.02, head: 0, L: [0.1, -0.2, 0.06], R: [0.1, -0.2, 0.06], aL: [0.25, 0.45, 0.6, 0], aR: [0.25, 0.45, 0.6, 0] };

// ---------- shots ----------
// loc: street | gym ; act: bully | bag | rope | shadow | low | final
const SHOTS0 = [
  { t0: 0, t1: D1, day: 1, loc: 'street', act: 'bully', cam: { cp: [-0.25, 1.35, 5.6], look: [-0.25, 1.75, -1], fov: 36, push: 0.5 } },
  { t0: D1, t1: 7.3, day: 3, loc: 'gym', act: 'bag', weak: 1, per: 0.62, cam: { cp: [GX - 0.3, 0.7, 4.3], look: [GX + 0.05, 0.75, 0], fov: 38, push: 0.4 } },
  { t0: 7.3, t1: 9.6, day: 30, loc: 'gym', act: 'rope', cam: { cp: [GX + 0.0, 0.8, 4.6], look: [GX + 0.0, 0.75, 0.3], fov: 36, push: 0.4 } },
  { t0: 9.6, t1: 11.9, day: 90, loc: 'gym', act: 'bag', per: 0.36, cam: { cp: [GX + 1.6, 0.9, 3.7], look: [GX + 0.0, 0.75, 0], fov: 38, push: 0.35 } },
  { t0: 11.9, t1: 14.2, day: 150, loc: 'gym', act: 'shadow', per: 0.3, cam: { cp: [GX - 1.5, 0.7, 3.8], look: [GX - 0.3, 0.75, 0], fov: 38, push: 0.35 } },
  { t0: 14.2, t1: 16.5, day: 240, loc: 'gym', act: 'bag', per: 0.27, cam: { cp: [GX - 0.6, 1.8, 4.2], look: [GX + 0.05, 0.6, 0], fov: 36, push: 0.4 } },
  { t0: 16.5, t1: 19, day: 330, loc: 'gym', act: 'bag', per: 0.24, power: 1, cam: { cp: [GX + 0.5, 0.4, 3.3], look: [GX + 0.05, 0.85, 0], fov: 42, push: 0.3 } },
];
const SHOTS = SHOTS0.map((S, i) => { if (!i) return S; const c = S.cam; const look = [c.look[0], c.look[1] + 0.07, c.look[2]]; return { ...S, cam: { ...c, look, cp: c.cp.map((v, k) => look[k] + (v - look[k]) * 1.2) } }; });
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1);
function dayAt(t) { if (t < 19) return shotAt(t).day; if (t < D2) return 364; return 365; }
const locAt = t => t < 19 ? shotAt(t).loc : (t < D2 ? 'gym' : 'street');
function punchesAt(t) {
  const P = d => Math.round(d * 274);
  if (t < D1) return 0;
  if (t < 19) { const i = SHOTS.indexOf(shotAt(t)); const S = SHOTS[i]; const a = P(SHOTS[i - 1].day), b = P(S.day); return Math.round(lerp(a, b, Math.pow(prog(t, S.t0 + 0.05, S.t1 - 0.2), 0.85))); }
  if (t < D2) { const n = lowImpacts.filter(x => x <= t).length; return Math.min(99999, 99999 - lowImpacts.length + n); }
  return t < FINAL_HIT ? 99999 : PUNCH_GOAL;
}

// ---------- sky (street) ----------
const SKY = [[5.5, '#1b2240', '#d77a58'], [6.5, '#3d5f9e', '#ffb48a'], [8, '#4f86cc', '#ffe0b8'], [12, '#3c86da', '#cfe7ff'], [16, '#3a74c4', '#ffe2a8'], [18.3, '#30508f', '#ff9a5a'], [19.4, '#1f2556', '#ff6a4a'], [20.4, '#0d1030', '#4a2c58'], [22, '#04060f', '#0c1226'], [24, '#03050c', '#0a0f20']];
const hx = h => new THREE.Color(h);
function skyAt(h) { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < h) i++; const [h0, a0, b0] = SKY[i], [h1, a1, b1] = SKY[i + 1]; const f = clamp((h - h0) / (h1 - h0)); return [hx(a0).lerp(hx(a1), f), hx(b0).lerp(hx(b1), f)]; }
const night = h => clamp((h - 18.8) / 1.6) ;
const sunElev = h => Math.sin(Math.PI * clamp((h - 5.8) / 13.6));
// background sky (redrawn each frame): gradient, sun/moon, stars, clouds, far skyline
const skyCv = document.createElement('canvas'); skyCv.width = 540; skyCv.height = 960; const skyTex = new THREE.CanvasTexture(skyCv); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;
const STARS = Array.from({ length: 160 }, () => [Math.random(), Math.random() * 0.6, 0.4 + Math.random() * 1.2, Math.random()]);
const CLOUDS = Array.from({ length: 7 }, (_, i) => [Math.random(), 0.08 + Math.random() * 0.3, 60 + Math.random() * 90, 0.5 + Math.random() * 0.5]);
const FAR = Array.from({ length: 26 }, (_, i) => [i / 26 - 0.02, 0.06 + Math.random() * 0.16, 0.03 + Math.random() * 0.03]);
function drawSky(h, t) {
  const g = skyCv.getContext('2d'), w = 540, hh = 960; const [top, hor] = skyAt(h); const nt = night(h);
  const gr = g.createLinearGradient(0, 0, 0, hh * 0.72); gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(1, '#' + hor.getHexString()); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
  if (nt > 0) for (const [x, y, r, p] of STARS) { g.globalAlpha = nt * (0.5 + 0.5 * Math.sin(t * 3 + p * 20)); g.fillStyle = '#fff'; g.fillRect(x * w, y * hh, r, r); }
  g.globalAlpha = 1;
  // sun / moon
  const se = sunElev(h); if (se > -0.05 && h < 20) { const sx = w * lerp(0.15, 0.85, clamp((h - 6) / 13)), sy = hh * (0.66 - 0.5 * se);
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 160); sg.addColorStop(0, 'rgba(255,240,200,0.95)'); sg.addColorStop(0.12, 'rgba(255,214,150,0.55)'); sg.addColorStop(1, 'rgba(255,180,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, hh);
    g.fillStyle = '#fff6df'; g.beginPath(); g.arc(sx, sy, 16, 0, 7); g.fill(); }
  if (nt > 0.3) { g.globalAlpha = nt; const mx = w * 0.72, my = hh * 0.16; const mg = g.createRadialGradient(mx, my, 0, mx, my, 90); mg.addColorStop(0, 'rgba(200,215,255,0.5)'); mg.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, hh);
    g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(mx, my, 18, 0, 7); g.fill(); g.fillStyle = '#' + top.getHexString(); g.beginPath(); g.arc(mx + 8, my - 5, 16, 0, 7); g.fill(); g.globalAlpha = 1; }
  // clouds drift
  for (const [x, y, cw, a] of CLOUDS) { const cx = ((x + t * 0.006) % 1.3 - 0.15) * w, cy = y * hh; const lit = hx('#ffffff').lerp(hor, 0.45).lerp(hx('#1a1f33'), nt * 0.85);
    g.globalAlpha = a * (0.55 - 0.25 * nt); g.fillStyle = '#' + lit.getHexString(); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + (k - 2) * cw * 0.28, cy + Math.abs(k - 2) * 4, cw * 0.32, cw * 0.14, 0, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  // far skyline silhouette with lit windows at night
  const sil = hx('#2a3550').lerp(hor, 0.35).lerp(hx('#05070d'), nt * 0.8); g.fillStyle = '#' + sil.getHexString();
  for (const [x, bh, bw] of FAR) { g.fillRect(x * w, hh * (0.72 - bh), bw * w + 1, hh * bh + 300); }
  if (nt > 0) { g.fillStyle = `rgba(255,205,120,${0.8 * nt})`; for (let i = 0; i < FAR.length; i++) { const [x, bh, bw] = FAR[i]; for (let k = 0; k < 9; k++) if (rnd(i * 13 + k) > 0.45) g.fillRect(x * w + 2 + rnd(i * 7 + k) * (bw * w - 4), hh * (0.72 - bh) + 4 + rnd(i * 3 + k * 5) * hh * bh * 0.9, 2, 2); } }
  skyTex.needsUpdate = true;
  return { top, hor, nt, se };
}

// ---------- shared materials ----------
const sbox = (w, h, d, m, x = 0, y = 0, z = 0) => box(w, h, d, m, x, y, z, scene);
const dark = std(0x1d1f24, 0.6, 0.4), metal = std(0xa8acb4, 0.35, 0.85);
const brickTex = (base, mortar) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) { const x = c * 64 + (r % 2 ? 32 : 0), y = r * 32; const v = (Math.random() - 0.5) * 26; const col = new THREE.Color(base); col.offsetHSL(0, 0, v / 255); g.fillStyle = '#' + col.getHexString(); g.fillRect(x + 2, y + 2, 60, 28); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const cyl = (r0, r1, h, m, x, y, z, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; scene.add(c); return c; };
const rod = (x0, y0, z0, x1, y1, z1, r = 0.02, m = metal) => { const v = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 10), m); c.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); c.castShadow = true; scene.add(c); return c; };

// ================= STREET (origin) =================
const asphalt = noiseTex('#26272b', 26000, 0.16); asphalt.repeat.set(12, 6);
const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), std(0xffffff, 0.75, 0, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, 8); road.receiveShadow = true; scene.add(road);
const swTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6c6a68'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgb(${100 + Math.random() * 14},${98 + Math.random() * 12},${95 + Math.random() * 10})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let i = 0; i < 20000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
swTex.wrapS = swTex.wrapT = THREE.RepeatWrapping; swTex.repeat.set(12, 1.5);
const sidewalkM = std(0xffffff, 0.85, 0, { map: swTex });
sbox(30, 0.12, 3.0, sidewalkM, 0, 0.06, -1.25); sbox(30, 0.14, 0.14, std(0x8d8b88, 0.8), 0, 0.07, 0.25);
// puddles that reflect the lamps at night
const puddleM = std(0x0b0c10, 0.05, 0.6, { transparent: true, opacity: 0.85 });
for (const [x, z, sx, sz] of [[-1.9, 1.0, 1.4, 0.6], [1.2, 1.6, 1.0, 0.45], [-0.6, -0.4, 0.7, 0.3]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), puddleM); p.rotation.x = -Math.PI / 2; p.scale.set(sx, sz, 1); p.position.set(x, z < 0.2 ? 0.125 : 0.006, z); p.receiveShadow = true; scene.add(p); }
// shop row behind the sidewalk
const brickS = brickTex('#5a4038', '#2a2220'); brickS.wrapS = brickS.wrapT = THREE.RepeatWrapping; brickS.repeat.set(7, 1.6);
const wallM = std(0xffffff, 0.92, 0, { map: brickS });
sbox(16, 3.6, 0.4, wallM, 0, 1.8, -2.95);
sbox(16, 0.25, 0.6, std(0x2a2b30, 0.7), 0, 3.6, -2.85);
const shutterTex = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { g.fillStyle = y % 16 ? '#8e9196' : '#6f7277'; g.fillRect(0, y, w, 8); } for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.15})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 1); } });
sbox(2.4, 2.3, 0.06, std(0xffffff, 0.55, 0.6, { map: shutterTex }), -2.6, 1.27, -2.73);
// shop window + sign (lit at night)
const shopCv = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe7b0'); gr.addColorStop(1, '#ffb867'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(60,40,20,.55)'; for (let i = 0; i < 6; i++) g.fillRect(20 + i * 82, 60, 60, 150); g.fillStyle = 'rgba(30,20,10,.8)'; g.fillRect(0, 210, w, 46); });
const shopM = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.2, metalness: 0.2, emissive: 0xffffff, emissiveMap: shopCv, emissiveIntensity: 0.2 });
sbox(2.6, 1.5, 0.05, shopM, 1.7, 1.55, -2.73);
const signCv = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#150d10'; g.fillRect(0, 0, w, h); g.font = '900 84px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff3a48'; g.fillText('MARKET 24', w / 2, h / 2 + 4); });
const signM = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveMap: signCv, emissiveIntensity: 0.3 });
sbox(2.6, 0.55, 0.08, signM, 1.7, 2.75, -2.7);
// second floor windows
const winSmall = std(0x1b2230, 0.25, 0.4, { emissive: 0xffc070, emissiveIntensity: 0 });
for (const x of [-5.5, -3.8, -0.4, 3.6, 5.4]) sbox(0.9, 0.6, 0.05, winSmall, x, 2.75, -2.73);
// dumpster, bags, cans
const dumpM = std(0x23483a, 0.55, 0.5);
sbox(1.6, 1.0, 0.95, dumpM, 3.2, 0.62, -2.1); sbox(1.66, 0.08, 1.02, std(0x1a1c20, 0.5, 0.3), 3.2, 1.16, -2.15).rotation.x = -0.25;
const bagM = std(0x0c0d10, 0.32, 0.1, { flatShading: true });
const BAGS = [[1.85, -1.65, 0.36], [2.3, -1.25, 0.32], [1.55, -1.05, 0.3], [2.6, -1.75, 0.34], [2.05, -0.75, 0.27], [2.55, -0.9, 0.3]];
for (const [x, z, r] of BAGS) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), bagM); b.scale.set(1, 0.78, 1); b.position.set(x, 0.12 + r * 0.7, z); b.rotation.set(Math.random(), Math.random(), Math.random()); b.castShadow = true; b.receiveShadow = true; scene.add(b); }
for (const [x, z] of [[-1.55, -2.3], [-1.05, -2.4]]) { cyl(0.24, 0.21, 0.75, metal, x, 0.5, z); cyl(0.26, 0.26, 0.05, metal, x, 0.9, z); }
// street lamp
const LAMP_S = [-3.3, -2.4];
cyl(0.06, 0.08, 4.6, dark, LAMP_S[0], 2.3, LAMP_S[1]); rod(LAMP_S[0], 4.5, LAMP_S[1], LAMP_S[0] + 0.1, 4.6, LAMP_S[1] + 0.9, 0.04, dark);
cyl(0.15, 0.3, 0.16, dark, LAMP_S[0] + 0.1, 4.55, LAMP_S[1] + 1.0);
const bulbM = new THREE.MeshBasicMaterial({ color: 0x332a1e }); const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 16), bulbM); bulb.position.set(LAMP_S[0] + 0.1, 4.46, LAMP_S[1] + 1.0); scene.add(bulb);
const streetSpot = new THREE.SpotLight(0xffc78a, 0, 16, 0.85, 0.55, 1.2); streetSpot.position.set(LAMP_S[0] + 0.1, 4.4, LAMP_S[1] + 1.0); streetSpot.target.position.set(-0.4, 0, -1.0); streetSpot.castShadow = true; streetSpot.shadow.mapSize.set(1024, 1024); scene.add(streetSpot, streetSpot.target);
const shopGlow = new THREE.PointLight(0xffb067, 0, 6, 1.6); shopGlow.position.set(1.7, 1.6, -1.9); scene.add(shopGlow);
// far apartment blocks
const winCv = () => canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 10; y += 30) for (let x = 12; x < w - 12; x += 30) if (Math.random() < 0.45) { g.fillStyle = Math.random() < 0.75 ? '#ffcf80' : '#9fd0ff'; g.fillRect(x, y, 16, 18); } });
const bodyTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#b9b0a4'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 10; y += 30) for (let x = 12; x < w - 12; x += 30) { g.fillStyle = '#3c4654'; g.fillRect(x, y, 16, 18); } });
const winMats = [];
for (const [x, z, w, h] of [[-9, -16, 7, 13], [-1, -20, 8, 18], [8, -17, 7, 15], [-17, -14, 7, 10], [16, -14, 7, 11]]) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: bodyTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: winCv(), emissiveIntensity: 0 }); winMats.push(m); sbox(w, h, 5, m, x, h / 2, z); }
const hemi = new THREE.HemisphereLight(0xbcd4ff, 0x2a2420, 0.5); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffb27a, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);

// ================= BOXING GYM (x = GX) =================
const gymWood = woodTex.clone(); gymWood.needsUpdate = true; gymWood.repeat.set(5, 4);
const gFloor = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), std(0xffffff, 0.55, 0, { map: gymWood })); gFloor.rotation.x = -Math.PI / 2; gFloor.position.set(GX, 0, 0.5); gFloor.receiveShadow = true; scene.add(gFloor);
const brickG = brickTex('#2e2624', '#151213'); brickG.wrapS = brickG.wrapT = THREE.RepeatWrapping; brickG.repeat.set(5, 2.4);
const gWallM = std(0xffffff, 0.9, 0, { map: brickG });
sbox(12, 5.5, 0.3, gWallM, GX, 2.75, -3.4); sbox(0.3, 5.5, 9, gWallM, GX - 5.2, 2.75, 0.5); sbox(0.3, 5.5, 9, gWallM, GX + 5.2, 2.75, 0.5);
sbox(12, 0.3, 9, std(0x151518, 0.9), GX, 5.4, 0.5);
// tall windows with the night / rain outside
const gWinCv = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#3a4a70'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,${190 + Math.random() * 50},120,${0.4 + Math.random() * 0.5})`; g.fillRect(Math.random() * w, h * 0.55 + Math.random() * h * 0.4, 6, 8); }
  g.fillStyle = '#111'; g.fillRect(w / 2 - 4, 0, 8, h); g.fillRect(0, h / 2 - 4, w, 8); });
const gWinM = new THREE.MeshStandardMaterial({ color: 0x0a0d14, emissive: 0xffffff, emissiveMap: gWinCv, emissiveIntensity: 0.55, roughness: 0.15 });
for (const x of [-3.6, -1.2, 3.6]) sbox(1.5, 2.4, 0.05, gWinM, GX + x, 3.0, -3.24);
// red neon sign on the wall (house red)
const neonCv = canvasTex(1024, 192, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.font = '900 130px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff2a3d'; g.shadowBlur = 30; g.fillStyle = '#ff5866'; g.fillText('NO DAYS OFF', w / 2, h / 2 + 6); });
const neonM = new THREE.MeshBasicMaterial({ map: neonCv, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.49), neonM); neon.position.set(GX + 1.2, 3.25, -3.23); scene.add(neon);
const neonL = new THREE.PointLight(0xff2a3d, 8, 6, 1.6); neonL.position.set(GX + 1.2, 3.1, -2.6); scene.add(neonL);
// boxing ring in the back right
const ringX = GX + 3.1, ringZ = -1.9;
sbox(3.2, 0.55, 2.6, std(0x1e2430, 0.85), ringX, 0.275, ringZ); sbox(3.0, 0.03, 2.4, std(0x3a4a66, 0.9), ringX, 0.565, ringZ);
const ropeM = std(0xd32032, 0.5, 0.1);
for (const [px, pz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]]) cyl(0.06, 0.06, 1.4, std(0xe8e8ec, 0.4), ringX + px, 1.25, ringZ + pz);
for (const y of [0.95, 1.3, 1.65]) { rod(ringX - 1.5, y, ringZ + 1.2, ringX + 1.5, y, ringZ + 1.2, 0.022, ropeM); rod(ringX - 1.5, y, ringZ + 1.2, ringX - 1.5, y, ringZ - 1.2, 0.022, ropeM); rod(ringX - 1.5, y, ringZ - 1.2, ringX + 1.5, y, ringZ - 1.2, 0.022, ropeM); }
// beam + heavy bags
sbox(9, 0.22, 0.22, dark, GX, 3.35, 0);
const bagLeather = std(0x7c111c, 0.45, 0.05), bagBand = std(0x111114, 0.5);
function makeBag(x, z) {
  const pivot = new THREE.Group(); pivot.position.set(x, 3.24, z); scene.add(pivot);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.7, 6), metal); chain.position.y = -0.85; pivot.add(chain);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.05, 22), bagLeather); body.position.y = -2.25; body.castShadow = true; pivot.add(body);
  for (const y of [-1.77, -2.73]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 22), bagBand); c.position.y = y; pivot.add(c); }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bagLeather); cap.position.y = -2.77; pivot.add(cap);
  return pivot;
}
const BAG_X = GX + 0.42; const mainBag = makeBag(BAG_X, 0); makeBag(GX - 2.6, -1.1); makeBag(GX - 4.0, -1.9);
// benches, tires, gloves on the wall, mirror strip
sbox(1.6, 0.08, 0.4, std(0x3a2a20, 0.7), GX - 3.4, 0.45, 1.2); for (const dx of [-0.65, 0.65]) sbox(0.08, 0.45, 0.34, dark, GX - 3.4 + dx, 0.22, 1.2);
for (const [x, z] of [[GX + 4.3, 1.4], [GX + 4.3, 2.1]]) { const tire = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.14, 10, 22), std(0x121214, 0.85)); tire.rotation.x = Math.PI / 2; tire.position.set(x, 0.14, z); tire.castShadow = true; scene.add(tire); }
for (const x of [-4.4, -4.0]) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), std(0xb81a2a, 0.45)); g.position.set(GX + x, 2.1, -3.2); scene.add(g); }
// pendant lamps
const gymLights = [];
for (const [x, z] of [[-0.2, 0.6], [-3.0, -0.6], [3.0, -1.6]]) { rod(GX + x, 5.25, z, GX + x, 4.2, z, 0.01, dark);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.3, 18, 1, true), std(0x16171a, 0.5, 0.6, { side: THREE.DoubleSide })); shade.position.set(GX + x, 4.1, z); scene.add(shade);
  const bm = new THREE.MeshBasicMaterial({ color: 0xffe2b0 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), bm); b.position.set(GX + x, 3.98, z); scene.add(b);
  const l = new THREE.PointLight(0xffd29a, 10, 9, 1.4); l.position.set(GX + x, 3.85, z); scene.add(l); gymLights.push({ l, bm }); }
const bagSpot = new THREE.SpotLight(0xfff0dc, 30, 10, 0.5, 0.5, 1.2); bagSpot.position.set(GX - 0.2, 4.6, 1.6); bagSpot.target.position.set(GX + 0.1, 1.0, 0); bagSpot.castShadow = true; bagSpot.shadow.mapSize.set(1024, 1024); scene.add(bagSpot, bagSpot.target);
const heroRim = new THREE.PointLight(0xff2a3d, 5, 5, 1.6); scene.add(heroRim);

// ================= characters =================
const hero = makeChar(true);
const bullies = [0, 1, 2].map(() => { const c = makeChar(false); c.grey = 1; return c; });
const [bA, bB, bC] = bullies; bA.root.scale.setScalar(1.12); bB.root.scale.setScalar(1.04);
setBulk(bA, 0.3); bA.fat = 0.25; setBulk(bB, 0.12); setBulk(bC, 0.05);
const heroBulk = day => 0.85 * Math.pow(clamp((day - 1) / 330), 0.75);

// punches: returns pose with arms extended around impact times
function punchPose(base, impacts, t, ext = 0.1, ret = 0.13, amp = 1) {
  const p = { ...base, aL: [...base.aL], aR: [...base.aR] }; let wl = 0, wr = 0;
  for (const [ti, arm] of impacts) { const d = t - ti; let w = 0; if (d > -ext && d <= 0) w = easeOut(1 + d / ext); else if (d > 0 && d < ret) w = 1 - ease(d / ret); if (arm === 'L') wl = Math.max(wl, w); else wr = Math.max(wr, w); }
  wl *= amp; wr *= amp;
  p.aL = p.aL.map((v, i) => lerp(v, JAB.aL[i], wl)); p.aR = p.aR.map((v, i) => lerp(v, CROSS.aR[i], wr));
  p.lean += 0.1 * wl + 0.2 * wr; p.head -= 0.05 * (wl + wr); p.R = [p.R[0] - 0.12 * wr, p.R[1], p.R[2]];
  return p;
}
// combos per shot (deterministic): [impact time, arm]
function comboImpacts(S) {
  const out = []; if (!S.per) return out; let t = S.t0 + 0.25; let k = 0;
  while (t < S.t1 - 0.05) { const pat = S.weak ? ['L', 'R'] : (k % 3 === 2 ? ['L', 'L', 'R', 'R'] : ['L', 'R', 'L']); for (const a of pat) { if (t >= S.t1 - 0.05) break; out.push([t, a]); t += S.per * (S.weak ? 1 : 0.62); } t += S.per * (S.weak ? 0.3 : 0.9); k++; }
  return out;
}
SHOTS.forEach(S => { S.impacts = comboImpacts(S); });
// low point: slow tired punches accelerating into the drop
const lowImpacts = []; { let t = 21.35, dt = 0.5, k = 0; while (t < 22.7) { lowImpacts.push(t); t += dt; dt = Math.max(0.13, dt * 0.8); k++; } }
const LOW_IMP = lowImpacts.map((t, i) => [t, i % 2 ? 'R' : 'L']);
const FINAL_HIT = 23.62;

// heavy bag swing from impacts
function bagSwing(t) {
  let imps = []; if (t < 19) { const S = shotAt(t); if (S.act === 'bag') imps = S.impacts.map(([ti, a]) => [ti, (S.weak ? 0.012 : 0.035 + (S.power ? 0.03 : 0)) * (a === 'R' ? 1.4 : 1)]); }
  else if (t < D2) imps = LOW_IMP.map(([ti, a], i) => [ti, 0.02 + 0.03 * i / LOW_IMP.length]);
  let ang = 0, tw = 0; for (const [ti, A] of imps) { const d = t - ti; if (d <= 0) continue; ang += A * Math.exp(-d / 1.1) * Math.sin(3.6 * d) * 4; tw += A * Math.exp(-d / 0.6) * Math.sin(9 * d); }
  return { ang, tw };
}
function lastImpact(t) { let imps = []; if (t < 19) imps = shotAt(t).impacts || []; else if (t < D2) imps = LOW_IMP; let best = -9; for (const [ti] of imps) if (ti <= t && ti > best) best = ti; return best; }

// ---------- hero ----------
const HERO_G = [GX - 0.32, 0, 0];
const trash = []; // thrown items (street, day 1)
function heroAt(t) {
  hero.root.visible = true; hero.gloves = false; hero.peel = false; const day = dayAt(t); setBulk(hero, heroBulk(day));
  const loc = locAt(t);
  if (t < D1) { // ---- day 1 on the street: walk in, get shoved, fall, trash
    let p, x, fwd = [1, 0, 0];
    if (t < 0.95) { x = lerp(-2.3, -0.62, t / 0.95); p = gaitPose(t * 7.5, false); p.head = 0.25; }
    else if (t < 1.12) { x = -0.62; p = mixPose(STAND, { ...STAND, head: 0.1 }, prog(t, 0.95, 1.1)); }
    else if (t < 1.65) { const u = prog(t, 1.12, 1.65); x = lerp(-0.62, -1.1, easeOut(u)); p = mixPose({ ...STAND, lean: -0.35, aL: [0.9, 0.6, 0.3, 0], aR: [0.9, 0.6, 0.3, 0], L: [0.4, -0.3, 0.1], R: [-0.2, -0.1, 0.1] }, SIT_G, ease(prog(u, 0.35, 1))); }
    else { x = -1.1; p = mixPose(SIT_G, SIT_HEAD, ease(prog(t, 3.3, 3.9))); }
    applyPose(hero, p); standAt(hero, [x, 0.12, -0.95], fwd);
    hero.peel = t > 3.05; return;
  }
  if (loc === 'gym') { hero.gloves = true;
    if (t < 19) { const S = shotAt(t);
      if (S.act === 'rope') { const ph = (t - S.t0) * Math.PI * 2 * 2.3; const hop = Math.abs(Math.sin(ph / 2)); const p = { ...ROPE, py: -0.02 + 0.0 * hop, aL: [0.25, 0.45 + 0.12 * Math.sin(ph), 0.6, 0], aR: [0.25, 0.45 + 0.12 * Math.sin(ph), 0.6, 0] }; hero.gloves = false;
        applyPose(hero, p); standAt(hero, [GX, 0.08 * Math.pow(Math.sin(ph / 2), 2) * 1.0 * (Math.cos(ph) > 0 ? 1 : 0) + 0.06 * Math.max(0, Math.sin(ph)), 0.35], [0, 0, 1]); return; }
      const base = S.act === 'shadow' ? { ...GUARD, lean: GUARD.lean + 0.03 * Math.sin(t * 9) } : GUARD;
      const bob = 0.025 * Math.sin(t * 7.5); const p = punchPose({ ...base, py: base.py + bob, head: base.head + 0.04 * Math.sin(t * 7.5) }, S.impacts, t, S.weak ? 0.16 : 0.09, S.weak ? 0.22 : 0.12, S.weak ? 0.8 : 1);
      if (S.weak) { p.lean += 0.06 * Math.sin(t * 2); }
      applyPose(hero, p); const sx = S.act === 'shadow' ? -0.25 + 0.06 * Math.sin(t * 3) : 0; standAt(hero, [HERO_G[0] + sx, 0, HERO_G[2]], [1, 0, 0]); return; }
    // low point
    if (t < 20.6) { applyPose(hero, breathe(KNEEL, t * 1.6, 2)); standAt(hero, [HERO_G[0] - 0.05, 0, HERO_G[2]], [1, 0, 0.15]); return; }
    if (t < 21.2) { applyPose(hero, mixPose(KNEEL, GUARD, ease(prog(t, 20.6, 21.15)))); standAt(hero, [HERO_G[0], 0, HERO_G[2]], [1, 0, 0]); return; }
    const p = punchPose({ ...GUARD, py: GUARD.py + 0.02 * Math.sin(t * 6) }, LOW_IMP, t, 0.1, 0.13); applyPose(hero, p); standAt(hero, HERO_G, [1, 0, 0]); return;
  }
  // ---- day 365, same street, night
  let p, x = -0.62;
  if (t < 23.08) p = mixPose(GUARD, SLIP, ease(prog(t, D2, 23.08)));            // slip under the swing
  else if (t < 23.4) p = SLIP;
  else if (t < FINAL_HIT) p = mixPose(SLIP, { ...GUARD, ...CROSS, lean: 0.42, py: -0.08, R: [-0.45, -0.1, 0.12] }, easeOut(prog(t, 23.4, FINAL_HIT)));
  else if (t < 24.1) p = { ...GUARD, ...CROSS, lean: 0.42, py: -0.08, R: [-0.45, -0.1, 0.12] };
  else if (t < 24.6) p = mixPose({ ...GUARD, ...CROSS, lean: 0.42, py: -0.08, R: [-0.45, -0.1, 0.12] }, GUARD, ease(prog(t, 24.1, 24.6)));
  else if (t < 25.3) p = mixPose(GUARD, STAND, ease(prog(t, 24.6, 25.2)));
  else { p = gaitPose((t - 25.3) * 6.5, false); p.head = -0.05; }
  if (t < 25.3) { applyPose(hero, breathe(p, t, t > 24.6 ? 1 : 0)); standAt(hero, [x, 0.12, -0.95], [1, 0, 0]); }
  else { x = lerp(-0.62, 1.4, (t - 25.3) / 1.7); applyPose(hero, p); standAt(hero, [x, 0.12, lerp(-0.95, -0.35, prog(t, 25.3, 26))], [1, 0, 0.25]); }
}

// ---------- bullies ----------
const bubbles = [];
function bullyAt(i, t) {
  const ch = bullies[i]; bubbles[i] = null; ch.phoneOn = false; const loc = locAt(t);
  if (loc !== 'street') { ch.root.visible = false; return; }
  ch.root.visible = true; const lt = t + i * 0.37, bob = Math.abs(Math.sin(lt * 9));
  const laughP = k => ({ ...LAUGHB, lean: LAUGHB.lean - 0.07 * bob * k, py: -0.02 * bob * k });
  if (t < D1) {
    if (i === 0) { // the shover
      let p; if (t < 0.9) p = breathe(STAND, t); else if (t < 1.12) p = mixPose(STAND, SHOVE, easeOut(prog(t, 0.9, 1.12))); else if (t < 1.5) p = mixPose(SHOVE, POINT, ease(prog(t, 1.25, 1.5))); else p = t < 2.6 ? { ...POINT, lean: POINT.lean - 0.05 * bob } : laughP(1);
      applyPose(ch, p); standAt(ch, [0.3, 0.12, -1.0], [-1, 0, 0.1]); if (t > 1.6) bubbles[i] = { s: 'LOSER', t0: 1.6 };
      if (t > 3.3) bubbles[i] = { s: 'HAHA', t0: 3.3 }; return; }
    if (i === 1) { // trash thrower
      let p; if (t < 2.2) p = { ...laughP(0.6), ...(t > 1.4 ? {} : {}) }; else if (t < 2.65) p = mixPose(STAND, LIFT, ease(prog(t, 2.2, 2.6))); else if (t < 2.85) p = mixPose(LIFT, THROW, easeOut(prog(t, 2.65, 2.82))); else p = t < 3.3 ? THROW : laughP(1);
      applyPose(ch, p); standAt(ch, [0.75, 0.12, -1.75], [-1, 0, 0.45]); if (t > 3.45) bubbles[i] = { s: 'LOL', t0: 3.45 }; return; }
    // filmer
    applyPose(ch, t > 2.9 && t < 3.6 ? { ...FILM, lean: FILM.lean - 0.06 * bob } : FILM); ch.phoneOn = true; standAt(ch, [1.05, 0.12, -0.35], [-1, 0, -0.2]);
    if (t > 1.9) bubbles[i] = { s: '#VIRAL', t0: 1.9 }; return;
  }
  // final night
  if (i === 0) {
    if (t < FINAL_HIT) { const p = t < 23.08 ? mixPose(WIND, SWING, easeOut(prog(t, D2, 23.12))) : mixPose(SWING, { ...SWING, lean: 0.5 }, prog(t, 23.12, 23.4)); applyPose(ch, p); standAt(ch, [0.35, 0.12, -1.0], [-1, 0, 0.1]); return; }
    // knocked back into the trash bags
    const u = prog(t, FINAL_HIT, 24.15); const th = lerp(0, 1.45, easeOut(u)); const x = lerp(0.35, 0.8, easeOut(u)), y = 0.12 + 0.35 * Math.sin(Math.PI * Math.min(1, u)) + lerp(0, 0.12, u);
    applyPose(ch, { lean: -0.2, head: -0.4, py: 0, L: [0.6, -0.4, 0.15], R: [0.9, -0.6, 0.12], aL: [1.2, 0.8, 0.4, 0], aR: [1.6, 0.6, 0.4, 0] });
    orient(ch, [-Math.cos(th), Math.sin(th), 0], [Math.sin(th), Math.cos(th), 0]); ch.root.position.set(x, y, lerp(-1.0, -1.35, u)); return;
  }
  const pos = i === 1 ? [1.25, -1.95] : [1.35, -0.3]; const back = ease(prog(t, 23.85 + 0.15 * i, 24.5 + 0.15 * i)); const aside = ease(prog(t, 25.2, 25.9));
  const x = pos[0] + 0.3 * back, z = pos[1] + (i === 2 ? 0.35 * back + 0.3 * aside : -0.35 * back - 0.1 * aside);
  let p = t < 23.75 ? (i === 2 ? FILM : laughP(1)) : mixPose(STAND, HANDS_UP, ease(prog(t, 23.75 + 0.1 * i, 24.0 + 0.1 * i)));
  if (t < 23.75 && i === 2) ch.phoneOn = true;
  applyPose(ch, breathe(p, t, 0.6)); standAt(ch, [x, 0.12, z], [-1, 0, i === 2 ? -0.2 : 0.35]);
  if (t > 25.0 + 0.2 * i && t < 27) bubbles[i] = { s: '...', t0: 25.0 + 0.2 * i };
}

// ---------- thrown trash (day 1) ----------
const ITEMS = Array.from({ length: 9 }, (_, i) => ({ kind: ['paper', 'can', 'paper', 'bottle', 'paper', 'can', 'box', 'paper', 'peel'][i], dx: (rnd(i + 1) - 0.5) * 0.9, dz: (rnd(i + 7) - 0.5) * 0.6, dl: rnd(i + 3) * 0.12, spin: (rnd(i + 5) - 0.5) * 18 }));
function drawTrash(t) {
  if (t < 2.75 || t >= D1) return; const from = [0.75, 1.95, -1.65], to = [-1.1, 0.12, -0.9];
  for (const [i, it] of ITEMS.entries()) {
    if (it.kind === 'peel') continue; const u = clamp((t - 2.75 - it.dl) / 0.38); if (t < 2.75 + it.dl) continue;
    const tx = to[0] + it.dx, tz = to[2] + it.dz; const x = lerp(from[0], tx, u), z = lerp(from[2], tz, u), y = lerp(from[1], 0.16, u) + 0.9 * Math.sin(Math.PI * u) * (1 - u * 0.4);
    const p = scrW(x, y, z); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.5, p.w.distanceTo(camera.position)));
    octx.save(); octx.translate(p.x, p.y); octx.rotate(u < 1 ? it.spin * (t - 2.75) : it.spin * 0.38); octx.strokeStyle = DARK; octx.lineWidth = Math.max(3, 0.018 * k);
    if (it.kind === 'paper') { octx.fillStyle = '#e9e6dc'; octx.beginPath(); for (let a = 0; a < 9; a++) { const r = 0.07 * k * (0.75 + 0.35 * rnd(i * 9 + a)); octx.lineTo(Math.cos(a / 9 * 6.283) * r, Math.sin(a / 9 * 6.283) * r); } octx.closePath(); octx.fill(); octx.stroke(); }
    else if (it.kind === 'can') { octx.fillStyle = '#c9cdd3'; octx.beginPath(); octx.roundRect(-0.045 * k, -0.08 * k, 0.09 * k, 0.16 * k, 0.015 * k); octx.fill(); octx.stroke(); octx.fillStyle = '#d4212f'; octx.fillRect(-0.045 * k, -0.03 * k, 0.09 * k, 0.06 * k); }
    else if (it.kind === 'bottle') { octx.fillStyle = 'rgba(120,200,150,.85)'; octx.beginPath(); octx.roundRect(-0.04 * k, -0.06 * k, 0.08 * k, 0.17 * k, 0.02 * k); octx.rect(-0.018 * k, -0.11 * k, 0.036 * k, 0.06 * k); octx.fill(); octx.stroke(); }
    else { octx.fillStyle = '#b08a5a'; octx.beginPath(); octx.rect(-0.08 * k, -0.06 * k, 0.16 * k, 0.12 * k); octx.fill(); octx.stroke(); }
    octx.restore();
  }
}
// trash bags bursting when the bully lands (final)
function burst(t) { const d = t - 23.95; if (d < 0 || d > 1.0) return; const c = scrW(1.7, 0.55, -1.3);
  for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.1 + 0.8 * rnd(i + 2)), v = 380 + 420 * rnd(i + 4); const x = c.x + Math.cos(a) * v * d, y = c.y + Math.sin(a) * v * d + 900 * d * d;
    octx.save(); octx.globalAlpha = 1 - prog(d, 0.6, 1.0); octx.translate(x, y); octx.rotate(d * 12 * (rnd(i) - 0.5)); octx.fillStyle = i % 3 ? '#e9e6dc' : '#c9cdd3'; octx.strokeStyle = DARK; octx.lineWidth = 4;
    octx.beginPath(); octx.roundRect(-11, -9, 22, 18, 4); octx.fill(); octx.stroke(); octx.restore(); } }
// rope drawn in 2D for the skipping shot
function drawRope(t) { const S = shotAt(t); if (!S || S.act !== 'rope') return; const ph = (t - S.t0) * Math.PI * 2 * 2.3; const hl = scr(hero.arms.L.hand), hr = scr(hero.arms.R.hand), hd = scr(hero.neck, 0, 0.3, 0), ft = scr(hero.legs.L.foot);
  const top = hd.y - 40, bot = ft.y + 25; const my = lerp(bot, top, (1 - Math.cos(ph)) / 2) * 1; const cy = 2 * my - (hl.y + hr.y) / 2;
  octx.save(); octx.strokeStyle = DARK; octx.lineWidth = 9; octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(hl.x, hl.y); octx.quadraticCurveTo((hl.x + hr.x) / 2, cy, hr.x, hr.y); octx.stroke();
  octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 5; octx.stroke(); octx.restore(); }
// impact burst on the bag / jaw
function impactFx(t) { const lt = lastImpact(t); const d = t - lt; if (lt < 0 || d > 0.18 || locAt(t) !== 'gym') return; const S = t < 19 ? shotAt(t) : null; if (S && S.act === 'shadow') return;
  const p = scrW(BAG_X - 0.2, 0.92, 0.05); octx.save(); octx.globalAlpha = 1 - d / 0.18; octx.strokeStyle = '#fff'; octx.lineWidth = 6; octx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + lt * 3, r0 = 30 + 160 * d, r1 = r0 + 40; octx.beginPath(); octx.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); octx.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); octx.stroke(); }
  octx.restore(); }
function finalFx(t) { const d = t - FINAL_HIT; if (d < 0 || d > 0.6) return; const p = scrW(0.2, 1.25, -1.0); octx.save(); octx.globalCompositeOperation = 'lighter';
  octx.globalAlpha = 1 - d / 0.6; octx.strokeStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 30; octx.lineWidth = 14 * (1 - d / 0.6) + 2; octx.beginPath(); octx.arc(p.x, p.y, 40 + 900 * d, 0, 7); octx.stroke();
  octx.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = 60 + 500 * d, r1 = r0 + 120; octx.strokeStyle = i % 2 ? '#fff' : RED; octx.beginPath(); octx.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); octx.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); octx.stroke(); }
  octx.restore(); }
// phone recording frame for the filmer (day 1)
function recDot(t) { if (t < 1.9 || t >= D1) return; octx.save(); octx.globalAlpha = 0.9 * (Math.floor(t * 2) % 2 ? 1 : 0.4); octx.fillStyle = RED; octx.beginPath(); octx.arc(W - (TT ? 250 : 120), 380, 12, 0, 7); octx.fill(); octx.restore(); }

// ---------- 2D overlay helpers ----------
function bubble(ch, b, t) {
  const hd = scr(ch.neck, 0, 0.17, 0); const a = prog(t, b.t0, b.t0 + 0.12), s = lerp(1.5, 1, easeOut(prog(t, b.t0, b.t0 + 0.22)));
  if (a <= 0) return; octx.save(); octx.globalAlpha = a; const fs = b.s === '...' ? 46 : 40; octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '2px';
  const w = octx.measureText(b.s).width + 44, h = fs + 34; const bx = clamp(hd.x, w / 2 + 16, W - w / 2 - (TT ? 150 : 16)), by = hd.y - 150 - (ch === bullies[2] ? 0 : 75);
  octx.translate(bx, by); octx.scale(s, s); octx.rotate((rnd(b.s.length + Math.floor(b.t0 * 7)) - 0.5) * 0.14);
  octx.fillStyle = b.s === '...' ? 'rgba(20,20,24,.92)' : '#fff'; octx.strokeStyle = DARK; octx.lineWidth = 6;
  octx.beginPath(); octx.roundRect(-w / 2, -h / 2, w, h, h / 2); octx.moveTo(-14, h / 2 - 2); octx.lineTo(clamp(hd.x - bx, -40, 40) * 0.5, h / 2 + 34); octx.lineTo(16, h / 2 - 2); octx.closePath();
  octx.stroke(); octx.fill(); octx.fillStyle = b.s === '...' ? '#9a9da4' : DARK; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(b.s, 1, 3); octx.restore();
}
function pill(label, y, red, alpha = 1, scale = 1, w = 330, fs = 62) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}
function bigCaption(lines, t0, t1, t, y = 520) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}
function rainOverlay(t, k) { if (k <= 0) return; octx.save(); octx.globalAlpha = 0.18 * k; octx.strokeStyle = '#9fb4ff'; octx.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const x = (rnd(i) * W * 1.2 + t * 60) % (W * 1.1), y = (rnd(i + 50) * H + t * 1800 * (0.7 + rnd(i + 9) * 0.6)) % (H + 200) - 100; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x - 8, y + 70); octx.stroke(); }
  octx.restore(); }
function sparks(t, k) { if (k <= 0) return; const p = scr(hero.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 460, y = p.y + 80 - ph * 420;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.8; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore(); }
function sweat(t, k) { if (k <= 0) return; const hd = scr(hero.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i / 6) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff'; octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 80, hd.y - 10 + ph * 110, 5, 9, 0, 0, 7); octx.fill(); }
  octx.restore(); }

// ---------- camera ----------

// ---------- counter ----------
const fmt = n => n.toLocaleString('en-US');
function counter(t, alpha, y) {
  if (alpha <= 0) return; const r = punchesAt(t); const done = r >= PUNCH_GOAL;
  const bump = 1 + 0.1 * pulse(t, lastImpact(t), 0.08) * (locAt(t) === 'gym' ? 1 : 0) + 0.3 * pulse(t, FINAL_HIT, 0.25);
  octx.save(); octx.globalAlpha = alpha;
  text('PUNCHES THROWN', W / 2, y, 24, 800, 'rgba(255,255,255,.75)', 6, 1);
  octx.save(); octx.translate(W / 2, y + 48); octx.scale(bump, bump); text(fmt(r), 0, 0, 60, 900, done ? '#ff2a3d' : '#fff', 1, 1, 'center', done ? 'rgba(255,42,61,.9)' : null); octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.18)'; octx.fillRect(W / 2 - 180, y + 88, 360, 6); octx.fillStyle = '#ff2a3d'; octx.shadowColor = RED; octx.shadowBlur = 10; octx.fillRect(W / 2 - 180, y + 88, 360 * r / PUNCH_GOAL, 6);
  octx.restore();
}

// ---------- camera ----------
function camAt(t) {
  if (t < 19) { const S = shotAt(t), c = S.cam, u = prog(t, S.t0, S.t1); const cp = [...c.cp]; const dir = [c.look[0] - cp[0], c.look[1] - cp[1], c.look[2] - cp[2]], L = Math.hypot(...dir);
    for (let k = 0; k < 3; k++) cp[k] += dir[k] / L * c.push * u; return { cp, look: c.look, fov: c.fov }; }
  if (t < D2) { const u = ease(prog(t, 19, D2)); return { cp: [GX + lerp(-1.6, -0.25, u), lerp(0.95, 0.7, u), lerp(5.6, 4.3, u)], look: [GX + lerp(-0.1, 0.0, u), lerp(0.62, 0.82, u), 0], fov: 38 }; }
  if (t < FINAL_HIT) { const u = prog(t, D2, FINAL_HIT); return { cp: [lerp(-0.2, -0.1, u), lerp(0.85, 0.8, u), lerp(4.5, 4.1, u)], look: [-0.15, 0.9, -1], fov: 38 }; }
  if (t < 24.4) { const u = prog(t, FINAL_HIT, 24.4); return { cp: [lerp(-0.1, 0.7, easeOut(u)), lerp(0.8, 0.95, u), lerp(4.1, 5.5, easeOut(u))], look: [lerp(-0.15, 0.7, easeOut(u)), 0.9, -1], fov: 38 }; }
  const u = ease(prog(t, 24.4, 26.6)); return { cp: [lerp(0.7, 0.55, u), lerp(0.95, 1.2, u), lerp(5.5, 6.3, u)], look: [lerp(0.7, 0.55, u), lerp(0.9, 1.0, u), -1.1], fov: 38 };
}
function hourAt(t) { return t < D1 ? lerp(18.55, 18.95, t / D1) : 23.3; }

// ---------- render ----------
const gymBg = new THREE.Color(0x050506);
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const low = t >= 19 && t < D2 ? 1 : 0, fin = t >= D2 ? 1 : 0;
  if (t < 27) {
    const loc = locAt(t);
    heroAt(t); bullies.forEach((_, i) => bullyAt(i, t));
    const sw = bagSwing(t); mainBag.rotation.z = -sw.ang; mainBag.rotation.y = sw.tw;
    if (loc === 'street') {
      const h = hourAt(t), sk = drawSky(h, t), nt = sk.nt, se = Math.max(0, sk.se); scene.background = skyTex;
      key.position.set(-9, 1.5 + se * 10, 4); key.target.position.set(0, 0, -1); key.color.copy(hx('#ff9a5a').lerp(hx('#ffe0b0'), clamp(se * 1.5))); key.intensity = 2.6 * clamp(se * 4);
      hemi.color.copy(sk.top).lerp(hx('#ffffff'), 0.3); hemi.groundColor.set(0x2a2420); hemi.intensity = lerp(0.7, 0.28, nt);
      const lampOn = lerp(0.25, 1, nt); streetSpot.intensity = 28 * lampOn; bulbM.color.copy(hx('#332a1e').lerp(hx('#ffe0a8'), lampOn));
      shopM.emissiveIntensity = lerp(0.5, 0.65, nt); signM.emissiveIntensity = lerp(0.7, 1.0, nt); shopGlow.intensity = 2 + 2 * nt; winSmall.emissiveIntensity = 0.9 * nt; winMats.forEach(m => m.emissiveIntensity = 0.8 * nt);
      gymLights.forEach(g => g.l.intensity = 0); bagSpot.intensity = 0; neonL.intensity = 0;
      scene.fog.color.copy(sk.hor).lerp(hx('#05070d'), nt * 0.6); scene.fog.density = 0.02;
      heroRim.position.set(hero.root.position.x - 0.5, 1.1, -1.6); heroRim.intensity = 2 + 5 * fin * (0.4 + pulse(t, FINAL_HIT, 0.8));
      renderer.toneMappingExposure = lerp(1.2, 1.4, nt);
    } else {
      scene.background = gymBg; key.intensity = 0; streetSpot.intensity = 0; shopGlow.intensity = 0;
      hemi.color.set(0xffd9b0); hemi.groundColor.set(0x1a1410); hemi.intensity = low ? 0.12 : 0.3;
      gymLights.forEach((g, i) => { g.l.intensity = low ? (i === 0 ? 7 : 0) : 10; g.bm.color.set(low && i ? 0x221a12 : 0xffe2b0); });
      bagSpot.intensity = low ? 22 : 30; neonL.intensity = low ? 7 : 4; gWinM.emissiveIntensity = low ? 0.35 : 0.55;
      heroRim.position.set(GX - 1.0, 1.4, -0.9); heroRim.intensity = 2.5 + 3 * low;
      scene.fog.color.set(0x0b0a0c); scene.fog.density = 0.03; renderer.toneMappingExposure = 1.3;
    }
    const cam = camAt(t); const shk = 0.03 * pulse(t, D1, 0.3) + 0.05 * pulse(t, D2, 0.4) + 0.09 * pulse(t, FINAL_HIT, 0.35) + 0.012 * pulse(t, lastImpact(t), 0.08) * (loc === 'gym' ? 1 : 0) + 0.04 * pulse(t, 1.12, 0.25); const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
    bloom.strength = 0.5 + 0.3 * fin;
    composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    if (low) rainOverlay(t, 0.35);
    hero.glowK = 0.4 + 0.45 * fin;
    drawSticks([hero, ...bullies], null, t);
    drawTrash(t); drawRope(t); impactFx(t); if (!CLEAN) finalFx(t); burst(t);
    sweat(t, low * (t < 21.2 ? 1 : 0.6) + (loc === 'gym' && t < 19 ? 0.4 : 0));
    if (fin) sparks(t, 1.0 * prog(t, FINAL_HIT, FINAL_HIT + 0.2));
    // vignette
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.5 + 0.2 * low})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (low) overlay('#0a1530', 0.15);
    if (!CLEAN) {
      bubbles.forEach((b, i) => { if (b && bullies[i].root.visible) bubble(bullies[i], b, t); });
      recDot(t);
      const hy = TT ? 230 : 190; const pa = prog(t, 0.05, 0.35); const day = dayAt(t);
      pill(`DAY ${day}`, hy, day === 365, pa, (t > D1 && t < 19 ? 1 + 0.08 * pulse(t, shotAt(t).t0, 0.2) : 1) * (1 + 0.18 * pulse(t, D2, 0.35)), 380);
      text('1 YEAR OF BOXING', W / 2, hy + 92, 30, 800, 'rgba(255,255,255,.85)', 6, pa * (1 - prog(t, D1 - 0.2, D1)));
      counter(t, prog(t, D1, D1 + 0.25) * (t < 24.6 ? 1 : 1 - prog(t, 24.6, 24.9)), hy + 82);
      bigCaption([['THEY PUSHED', '#fff', 92], ['HIM.', RED, 92]], 1.0, 2.68, t);
      bigCaption([['THEY THREW', '#fff', 92], ['TRASH.', RED, 92]], 2.78, 4.85, t);
      bigCaption([['SO HE FOUND', '#fff', 92], ['A GYM.', RED, 92]], 5.1, 7.25, t);
      bigCaption([['EVERY', '#fff', 92], ['PUSH.', RED, 92]], 7.4, 9.55, t);
      bigCaption([['EVERY', '#fff', 92], ['LAUGH.', RED, 92]], 9.7, 11.85, t);
      bigCaption([['BECAME', '#fff', 92], ['FUEL.', RED, 92]], 12.0, 14.15, t);
      bigCaption([['HE GOT', '#fff', 92], ['FASTER.', RED, 92]], 14.3, 16.45, t);
      bigCaption([['HE GOT', '#fff', 92], ['STRONGER.', RED, 92]], 16.6, 18.95, t);
      bigCaption([['TIRED.', '#fff', 96]], 19.2, 21.0, t);
      bigCaption([['ONE MORE', '#fff', 96], ['ROUND.', RED, 96]], 21.1, 22.75, t);
      bigCaption([['100,000.', RED, 150]], FINAL_HIT + 0.02, 24.45, t, 540);
      bigCaption([['SAME STREET.', '#fff', 88], ['DIFFERENT', RED, 92], ['MAN.', RED, 92]], 24.6, 26.95, t, 470);
      if (!TT) text('EVERYONE QUITS. ONE STAYS.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    if (!CLEAN) {
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.6 * pulse(t, D2, 0.25));
    for (const S of SHOTS.slice(2)) overlay('#fff', 0.22 * pulse(t, S.t0, 0.12));
    overlay('#ff2a3d', 0.35 * pulse(t, FINAL_HIT, 0.2)); overlay('#fff', 0.5 * pulse(t, FINAL_HIT, 0.06));
    }
  }
  // final card
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('They pushed him on Day 1.', W / 2, 860 - 20 * (1 - a1), 58, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('NOW THEY', 1, 0); octx.fillText('STEP ASIDE.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
