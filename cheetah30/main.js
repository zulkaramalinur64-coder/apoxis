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
// ================= WHO OUTRUNS THE CHEETAH? — Ego / Motivation / Adrenaline vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const CV = 7;            // cheetah cruise speed (m/s)
const SIT_SAD = { lean: 0.6, head: 0.55, py: -0.1, L: [1.5, -1.65, 0.15], R: [1.5, -1.65, 0.15], aL: [1.25, 0.35, 1.45, 0], aR: [1.25, 0.35, 1.45, 0] };
const POINT = { lean: -0.12, head: -0.15, L: [0.1, -0.1, 0.1], R: [-0.1, 0, 0.1], aL: [0.4, 0.3, 1.5, 0], aR: [1.45, 0.12, 0.05, 0] };
const HANDS_KNEES = { lean: 0.75, head: -0.3, py: -0.12, L: [0.45, -0.6, 0.12], R: [0.2, -0.45, 0.12], aL: [0.75, 0.15, 0.25, 0], aR: [0.75, 0.15, 0.25, 0] };

// gap = runner x - cheetah x (m). catchT: when the cheetah gets him.
const PANELS = [
  { name: 'EGO', sub: 'Runs to be seen.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', excuse: 'LOOKED BACK', x0: 0, catchT: 13.5,
    sky: ['#2a1650', '#c86fd8', '#ffd2f0'], sun: 0xff9be8,
    gap: t => t < D1 ? 2.0 : t < 11.4 ? lerp(2.0, 2.6, ease(prog(t, D1, 9))) : lerp(2.6, 0.75, Math.pow(prog(t, 11.4, 13.5), 1.6)) },
  { name: 'MOTIVATION', sub: 'Runs while it feels good.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', excuse: 'NOT FEELING IT', x0: 2000, catchT: 18.3,
    sky: ['#0c1d45', '#3f7fd0', '#cfe8ff'], sun: 0xbfe0ff,
    gap: t => t < D1 ? 2.0 : t < 15.4 ? 2.0 + 0.3 * Math.sin((t - D1) * 0.9) * prog(t, D1, 6) : lerp(2.0 + 0.3 * Math.sin(10.4 * 0.9), 0.75, Math.pow(prog(t, 15.4, 18.3), 1.5)) },
  { name: 'ADRENALINE', sub: 'Fast. Then empty.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', excuse: 'EMPTY', x0: 4000, catchT: 8.7,
    sky: ['#3a1206', '#e0621c', '#ffd88a'], sun: 0xffb060,
    gap: t => t < D1 ? 2.0 : t < 7.1 ? lerp(2.0, 3.3, easeOut(prog(t, D1, 7.1))) : lerp(3.3, 0.75, Math.pow(prog(t, 7.1, 8.7), 1.4)) },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, sky: ['#14040a', '#a3142a', '#ff9a6a'], sun: 0xff6a50 };
const ALL = [...PANELS, HERO];

// ---------- precomputed tracks ----------
const DT = 1 / 240, NS = Math.ceil(31 / DT);
function track(P) {
  P.rx = new Float32Array(NS); P.cx = new Float32Array(NS); P.rph = new Float32Array(NS); P.cph = new Float32Array(NS); P.rv = new Float32Array(NS);
  let rph = 0, cph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT; let cx, rx;
    if (P === HERO) { // discipline: steady jog; the cheetah overheats and gives up
      rx = P.x0 + 6.0 * Math.max(0, t - D2) + 2.4; const tc = Math.max(0, t - D2); const cv = t < 24.1 ? 6.5 : 6.5 * (1 - ease(prog(t, 24.1, 25.3)));
      cx = k ? P.cx[k - 1] + (t > D2 ? cv * DT : 0) : P.x0; }
    else { const tt = Math.min(t, P.catchT); cx = P.x0 + CV * tt; rx = cx + P.gap(tt); }
    P.rx[k] = rx; P.cx[k] = cx;
    const rv = k ? (rx - P.rx[k - 1]) / DT : CV; const cv = k ? (cx - P.cx[k - 1]) / DT : CV; P.rv[k] = rv;
    rph += Math.max(0, rv) * DT * Math.PI / 1.15; cph += Math.max(0, cv) * DT * 2 * Math.PI / 3.6; P.rph[k] = rph; P.cph[k] = cph; }
}
ALL.forEach(track);
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };

// ---------- savanna strips (one per panel, far apart on x) ----------
const grassTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b08a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(70,50,15,${Math.random() * 0.25})` : `rgba(240,210,120,${Math.random() * 0.22})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 3 + Math.random() * 5); } });
grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(90, 18);
const dirtTex = noiseTex('#8e6a3e', 22000, 0.2); dirtTex.repeat.set(160, 1);
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x3a2a14, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.55, c[1]); gr.addColorStop(0.68, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = w * 0.7, sy = h * 0.62; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 150); sg.addColorStop(0, 'rgba(255,250,230,1)'); sg.addColorStop(0.15, 'rgba(255,240,200,.8)'); sg.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.25; g.fillStyle = c[2]; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.3), 60 + Math.random() * 60, 8 + Math.random() * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
const barkM = std(0x3a2a1e, 0.9), leafM = std(0x3d5a26, 0.85, 0, { flatShading: true }), leafM2 = std(0x4b6a2c, 0.85, 0, { flatShading: true }), rockM = std(0x6e6258, 0.9, 0, { flatShading: true }), tuftM = std(0xc9a24e, 0.9, 0, { flatShading: true });
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[2]), 0.4);
  const L = 420, cx = P.x0 + L / 2 - 30;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(L, 90), std(0xffffff, 0.95, 0, { map: grassTex })); ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0, -25); ground.receiveShadow = true; g.add(ground);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.8), std(0xffffff, 0.95, 0, { map: dirtTex })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(cx, 0.005, 0); dirt.receiveShadow = true; g.add(dirt);
  const R = (i) => rnd(i * 7.31 + idx * 101.7);
  for (let i = 0; i < 70; i++) { // acacias
    const x = P.x0 - 25 + i * 6.2 + R(i) * 4, z = -5 - R(i + 1) * 16, s = 0.8 + R(i + 2) * 0.8;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.11 * s, 2.0 * s, 6), barkM); tr.position.set(x, 1.0 * s, z); tr.rotation.z = (R(i + 3) - 0.5) * 0.3; tr.castShadow = true; g.add(tr);
    const cn = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), R(i + 4) > 0.5 ? leafM : leafM2); cn.scale.set(1.7 * s, 0.32 * s, 1.2 * s); cn.position.set(x + (R(i + 5) - 0.5) * 0.4, 2.05 * s, z); cn.castShadow = true; g.add(cn);
    if (R(i + 6) > 0.5) { const c2 = cn.clone(); c2.scale.multiplyScalar(0.6); c2.position.set(x + 0.7 * s, 1.75 * s, z + 0.2); g.add(c2); } }
  for (let i = 0; i < 160; i++) { // grass tufts, some in the foreground for parallax
    const x = P.x0 - 25 + i * 2.6 + R(i + 9) * 2, fg = R(i + 10) > 0.55, z = fg ? 1.3 + R(i + 11) * 1.8 : -1.2 - R(i + 11) * 4, s = 0.25 + R(i + 12) * 0.35;
    const tf = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s * 2, 0.7 * s * 2, 5), tuftM); tf.position.set(x, 0.35 * s * 2, z); tf.castShadow = true; g.add(tf); }
  for (let i = 0; i < 40; i++) { const x = P.x0 - 25 + i * 10 + R(i + 20) * 6, z = -1.6 - R(i + 21) * 6, s = 0.15 + R(i + 22) * 0.35; const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM); rk.position.set(x, s * 0.5, z); rk.scale.y = 0.6; rk.castShadow = true; rk.receiveShadow = true; g.add(rk); }
  const hillM = std(new THREE.Color(P.sky[0]).lerp(new THREE.Color('#2a1d10'), 0.5).getHex(), 1, 0, { flatShading: true });
  for (let i = 0; i < 18; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), hillM); h.scale.set(25 + R(i + 30) * 25, 5 + R(i + 31) * 7, 10); h.position.set(P.x0 - 40 + i * 26, 0, -70 - R(i + 32) * 15); g.add(h); }
}
ALL.forEach(makeStrip);

// ---------- runners ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.6);
function runPose(ph, k = 1, tired = 0) { const p = gaitPose(ph, true); p.lean = lerp(0.12, 0.28, k) + 0.15 * tired; p.head = -0.1 + 0.25 * tired; return p; }
function placeRunner(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.scale.setScalar(1);
  const rx = at(P.rx, t), ph = at(P.rph, t), v = at(P.rv, t);
  if (P === HERO) { const p = runPose(ph, 0.55); p.lean = 0.14; applyPose(ch, p); standAt(ch, [rx, 0.02 + 0.03 * Math.abs(Math.sin(ph)), 0], [1, 0, 0]); return; }
  if (t < P.catchT) {
    let p = runPose(ph, clamp(v / 9), 0); let fwd = [1, 0, 0];
    if (P.name === 'ADRENALINE') { if (t > D1 && t < 7.1) { p.lean = 0.42; } if (t > 7.4) { p = mixPose(runPose(ph, 0.3, 1), HANDS_KNEES, ease(prog(t, 8.0, 8.5))); ch.tag = 'EMPTY'; ch.tagCol = '#ffcf8a'; ch.tagA = prog(t, 7.4, 7.6); } }
    if (P.name === 'EGO' && t > 11.4) { const u = ease(prog(t, 11.4, 11.8)); fwd = [Math.cos(Math.PI * u), 0, Math.sin(Math.PI * u) * 0.3];
      p = mixPose(p, { ...POINT, py: -0.02 * Math.abs(Math.sin(t * 9)) }, u); ch.tag = "CAN'T CATCH ME"; ch.tagCol = '#e3c6ff'; ch.tagA = prog(t, 11.6, 11.8); }
    if (P.name === 'MOTIVATION' && t > 15.4) { const u = prog(t, 15.4, 17.0); p = mixPose(runPose(ph, 0.3, u), { ...gaitPose(ph, false), lean: 0.25, head: 0.3 }, ease(u));
      if (t > 16.0) { ch.tag = 'NOT FEELING IT'; ch.tagCol = '#bfe2ff'; ch.tagA = prog(t, 16.0, 16.2); } }
    applyPose(ch, p); standAt(ch, [rx, 0.02, 0], fwd); return;
  }
  // caught: dust, then he sits in the dirt, grey, with his excuse
  const d = t - P.catchT; ch.grey = clamp((d - 0.2) / 0.5);
  if (d < 0.35) { const p = mixPose(runPose(ph, 0.2, 1), { ...SIT_SAD, lean: 0.9 }, ease(d / 0.35)); applyPose(ch, p); standAt(ch, [rx + 0.4 * easeOut(d / 0.35), 0.02, 0], [1, 0, 0]); return; }
  applyPose(ch, breathe(SIT_SAD, t, 0.6)); standAt(ch, [rx + 0.4, 0.02, 0.1], [0.3, 0, 1]);
  if (d > 0.9) { ch.tag = P.excuse; ch.tagCol = '#cfd2d8'; ch.tagA = prog(d, 0.9, 1.1); }
}

// ---------- the cheetah (2D, drawn from projected 3D points) ----------
const SPOTS = Array.from({ length: 46 }, (_, i) => [rnd(i + 3), 0.12 + rnd(i + 17) * 0.75, 0.6 + rnd(i + 31) * 0.6]);
function cheetahState(P, t) {
  const cx = at(P.cx, t), ph = at(P.cph, t);
  if (P === HERO) { const v = t < 24.1 ? 1 : 1 - ease(prog(t, 24.1, 25.3)); const sit = 0; return { x: cx, y: 0, ph, mode: v > 0.05 ? 'run' : 'stand', run: v, sit, pant: prog(t, 24.6, 25.0) }; }
  if (t < P.catchT - 0.32) return { x: cx, y: 0, ph, mode: 'run', run: 1 };
  if (t < P.catchT + 0.25) { const u = prog(t, P.catchT - 0.32, P.catchT + 0.25); const rx = at(P.rx, P.catchT); const x0 = at(P.cx, P.catchT - 0.32);
    return { x: lerp(x0, rx - 0.55, easeOut(u)), y: 0.55 * Math.sin(Math.PI * u), ph: 0.15, mode: 'leap', run: 1 }; }
  const rx = at(P.rx, P.catchT); return { x: rx - 0.55, y: 0, ph: 0, mode: 'stand', run: 0, pant: 1, sit: 0 };
}
function drawCheetah(C, z, t, glow) {
  const run = C.mode === 'run' || C.mode === 'leap'; const ph = C.ph, c = Math.cos(ph), s = Math.sin(ph);
  const flex = run ? 0.5 * (1 - c) * (C.run ?? 1) : 0.15; const sit = C.sit || 0;
  const W2 = (lx, ly) => scrW(C.x + lx, C.y + ly, z);
  // skeleton (local metres, facing +x)
  const bob = run ? 0.04 * Math.sin(2 * ph) : 0.01 * Math.sin(t * 6) * (C.pant || 0);
  const H = [-0.5 + 0.12 * flex, lerp(0.7 + bob + 0.03 * s, 0.3, sit)], S = [0.48 - 0.08 * flex, 0.74 + bob - 0.02 * s], M = [0, 0.8 + 0.1 * flex + bob - 0.06 * sit];
  const lean = run ? 0 : 0;
  const quad = (a, b, cc, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * cc[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * cc[1]];
  const depth = u => 0.23 + 0.05 * Math.exp(-Math.pow((u - 0.0) / 0.15, 2)) - 0.05 * Math.exp(-Math.pow((u - 0.42) / 0.18, 2)) + 0.16 * Math.exp(-Math.pow((u - 0.86) / 0.2, 2));
  const top = [], bot = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16, p = quad(H, M, S, u); top.push(p); bot.push([p[0] + 0.03 * (u - 0.5), p[1] - depth(u)]); }
  const head = [S[0] + 0.3, S[1] + (run ? 0.05 - 0.04 * flex : -0.1 * (C.pant || 0) + 0.04 * sit)];
  // legs: angle from vertical (+ forward)
  const legs = [];
  const leg = (root, a, b, l1, l2, back) => { const e = [root[0] + l1 * Math.sin(a), root[1] - l1 * Math.cos(a)]; const a2 = back ? a + b : a - b; const p = [e[0] + l2 * Math.sin(a2), e[1] - l2 * Math.cos(a2)]; return [root, e, p]; };
  for (const [far, off] of [[1, 0.45], [0, 0]]) {
    let fa, fb, ra, rb;
    if (run) { const pf = ph + off, pr = ph + off + 0.3; fa = 0.95 * Math.cos(pf) * (C.run ?? 1); fb = 0.15 + 1.5 * Math.max(0, -Math.sin(pf)) * (C.run ?? 1); ra = -0.95 * Math.cos(pr) * (C.run ?? 1) + 0.1; rb = 0.5 + 0.9 * Math.max(0, Math.sin(pr)) * (C.run ?? 1); if (C.mode === 'leap') { fa = 1.1; fb = 0.2; ra = -1.0; rb = 0.3; } }
    else { fa = far ? 0.08 : -0.04; fb = 0.05; ra = far ? -0.05 : 0.06; rb = 0.35; }
    const F = leg([S[0] - 0.06, S[1] - 0.24], fa, fb, 0.34, 0.34, true);
    let Rr = leg([H[0] + 0.05, H[1] - 0.12], ra, rb, 0.34, 0.4, false);
    if (sit > 0) { const Rs = [[H[0] + 0.05, H[1] - 0.1], [H[0] + 0.32, 0.1], [H[0] + 0.05, 0.03]]; Rr = Rr.map((p, k) => [lerp(p[0], Rs[k][0], sit), lerp(p[1], Rs[k][1], sit)]); }
    legs.push({ far, F, R: Rr });
  }
  // tail
  const tb = [H[0] - 0.02, H[1] - 0.02]; const sw = run ? s : Math.sin(t * 2.2) * 0.6;
  const tail = [tb, [tb[0] - 0.35, tb[1] - 0.12 + 0.05 * sw], [tb[0] - 0.68, tb[1] - 0.2 + 0.1 * sw - 0.1 * sit], [tb[0] - 0.9, tb[1] - 0.06 + 0.16 * sw - 0.15 * sit]];
  // ---- draw ----
  const pc = W2(0, 0.5); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.3, pc.w.distanceTo(camera.position)));
  const ol = Math.max(3, 0.022 * k); const FUR = C.grey ? '#8d8a85' : '#e2a84a', FUR2 = C.grey ? '#6d6a66' : '#c98d34', BELLY = C.grey ? '#b9b6b0' : '#f6deaa';
  const P2 = p => { const q = W2(p[0], p[1]); return [q.x, q.y]; };
  const shapes = [];
  const capsule = (pts, w0, w1, col) => { // tapered polyline -> polygon (widths in metres)
    const sp = pts.map(P2); const L = [], R = []; for (let i = 0; i < sp.length; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const ln = Math.hypot(dx, dy) || 1; dx /= ln; dy /= ln; const w = lerp(w0, w1, i / (sp.length - 1)) * k / 2; L.push([sp[i][0] - dy * w, sp[i][1] + dx * w]); R.push([sp[i][0] + dy * w, sp[i][1] - dx * w]); }
    const e = sp[sp.length - 1], st = sp[0], we = w1 * k / 2, ws = w0 * k / 2; const out = [...L]; const a1 = Math.atan2(L[L.length - 1][1] - e[1], L[L.length - 1][0] - e[0]);
    for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; out.push([e[0] + Math.cos(an) * we, e[1] + Math.sin(an) * we]); } out.push(...R.reverse());
    const a2 = Math.atan2(R[R.length - 1][1] - st[1], R[R.length - 1][0] - st[0]); for (let i = 1; i < 8; i++) { const an = a2 - Math.PI * i / 8; out.push([st[0] + Math.cos(an) * ws, st[1] + Math.sin(an) * ws]); }
    shapes.push({ pts: out, col }); return out; };
  const legShapes = (lg, col) => { capsule(lg.R, 0.21, 0.08, col); capsule([lg.R[1], lg.R[2]], 0.085, 0.065, col); capsule(lg.F, 0.15, 0.07, col); };
  legShapes(legs[0], FUR2);
  capsule(tail, 0.075, 0.05, FUR);
  // body polygon
  const body = [...top.map(P2), ...[...bot].reverse().map(P2)];
  const rump = []; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + Math.PI * i / 8; rump.push(P2([H[0] + Math.cos(a) * 0.1, (H[1] - depth(0) / 2) + Math.sin(a) * depth(0) / 2])); }
  const bodyPts = [...top.map(P2), ...(() => { const o = []; for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - Math.PI * i / 8; o.push(P2([S[0] + Math.cos(a) * 0.12, (S[1] - depth(1) / 2) + Math.sin(a) * depth(1) / 2])); } return o; })(), ...[...bot].reverse().map(P2), ...rump.reverse()];
  shapes.push({ pts: bodyPts, col: FUR, body: true });
  capsule([[S[0] - 0.02, S[1] - 0.06], [(S[0] + head[0]) / 2, (S[1] + head[1]) / 2 + 0.02], head], 0.2, 0.15, FUR);
  legShapes(legs[1], FUR);
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  // ground shadow
  const sh = W2(0, -C.y); octx.save(); octx.globalAlpha = 0.35 * (1 - clamp(C.y / 0.8)); octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(sh.x, sh.y, 0.75 * k, 0.07 * k, 0, 0, 7); octx.fill(); octx.restore();
  octx.shadowColor = glow || 'rgba(0,0,0,0)'; octx.shadowBlur = 0.25 * k; octx.fillStyle = '#0a0c10'; octx.strokeStyle = '#0a0c10'; octx.lineWidth = ol * 2;
  for (const sp of shapes) { poly(sp.pts); octx.fill(); octx.stroke(); }
  const hp = W2(head[0], head[1]), mz = W2(head[0] + 0.11, head[1] - 0.04), er = W2(head[0] - 0.05, head[1] + 0.1);
  octx.beginPath(); octx.arc(hp.x, hp.y, 0.115 * k + ol, 0, 7); octx.fill(); octx.beginPath(); octx.ellipse(mz.x, mz.y, 0.08 * k + ol, 0.06 * k + ol, 0, 0, 7); octx.fill();
  octx.beginPath(); octx.arc(er.x, er.y, 0.045 * k + ol, 0, 7); octx.fill();
  octx.shadowBlur = 0;
  for (const sp of shapes) { poly(sp.pts); octx.strokeStyle = '#0a0c10'; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sp.col; octx.fill();
    if (sp.body) { octx.save(); poly(sp.pts); octx.clip();
      // belly
      octx.fillStyle = BELLY; octx.beginPath(); const bb = bot.map(P2); octx.moveTo(...bb[0]); for (const q of bb) octx.lineTo(...q); for (let i = bb.length - 1; i >= 0; i--) { const q = P2([bot[i][0], bot[i][1] + depth(i / 16) * 0.32]); octx.lineTo(...q); } octx.fill();
      octx.fillStyle = C.grey ? '#3a3a3a' : '#2a1c10';
      for (const [u, v, r] of SPOTS) { const p = quad(H, M, S, u); const q = W2(p[0], p[1] - v * depth(u)); octx.beginPath(); octx.ellipse(q.x, q.y, 0.026 * k * r, 0.02 * k * r, 0.3, 0, 7); octx.fill(); }
      octx.restore(); } }
  // tail rings + white tip
  octx.strokeStyle = '#0a0c10'; octx.lineWidth = 0.05 * k * 0.8; for (const f of [0.72, 0.84]) { const a = P2(quad(tail[1], tail[2], tail[3], f)); octx.beginPath(); octx.arc(a[0], a[1], 0.03 * k, 0, 7); octx.fillStyle = '#0a0c10'; octx.fill(); }
  { const a = P2(tail[3]); octx.fillStyle = '#f4f1ea'; octx.beginPath(); octx.arc(a[0], a[1], 0.025 * k, 0, 7); octx.fill(); }
  // head
  octx.fillStyle = FUR; octx.beginPath(); octx.arc(er.x, er.y, 0.045 * k, 0, 7); octx.fill(); octx.fillStyle = '#2a1c10'; octx.beginPath(); octx.arc(er.x, er.y, 0.022 * k, 0, 7); octx.fill();
  octx.fillStyle = FUR; octx.beginPath(); octx.arc(hp.x, hp.y, 0.115 * k, 0, 7); octx.fill();
  octx.fillStyle = BELLY; octx.beginPath(); octx.ellipse(mz.x, mz.y, 0.08 * k, 0.06 * k, 0, 0, 7); octx.fill();
  for (const [dx, dy] of [[-0.05, 0.05], [0.0, 0.08], [-0.08, -0.01], [0.03, 0.04]]) { const q = W2(head[0] + dx, head[1] + dy); octx.fillStyle = '#2a1c10'; octx.beginPath(); octx.arc(q.x, q.y, 0.012 * k, 0, 7); octx.fill(); }
  const ey = W2(head[0] + 0.05, head[1] + 0.025); octx.fillStyle = C.grey ? '#ddd' : '#ffc23a'; octx.shadowColor = C.grey ? 'rgba(0,0,0,0)' : 'rgba(255,190,60,.9)'; octx.shadowBlur = 0.08 * k;
  octx.beginPath(); octx.ellipse(ey.x, ey.y, 0.03 * k, 0.022 * k, 0, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.fillStyle = '#0a0c10'; octx.beginPath(); octx.arc(ey.x + 0.008 * k, ey.y, 0.012 * k, 0, 7); octx.fill();
  // tear mark + nose + mouth
  const t0 = W2(head[0] + 0.07, head[1] + 0.005), t1 = W2(head[0] + 0.1, head[1] - 0.07); octx.strokeStyle = '#0a0c10'; octx.lineWidth = 0.016 * k; octx.beginPath(); octx.moveTo(t0.x, t0.y); octx.quadraticCurveTo(t0.x + 0.005 * k, (t0.y + t1.y) / 2, t1.x, t1.y); octx.stroke();
  const ns = W2(head[0] + 0.18, head[1] - 0.02); octx.fillStyle = '#0a0c10'; octx.beginPath(); octx.arc(ns.x, ns.y, 0.022 * k, 0, 7); octx.fill();
  const open = C.mode === 'leap' ? 1 : (C.pant ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9)) : 0.35 + 0.2 * Math.abs(Math.sin(ph)));
  const m0 = W2(head[0] + 0.17, head[1] - 0.065), m1 = W2(head[0] + 0.06, head[1] - 0.075 - 0.04 * open);
  octx.fillStyle = '#5a1018'; octx.beginPath(); octx.moveTo(m0.x, m0.y); octx.lineTo(m1.x, m1.y); octx.lineTo(W2(head[0] + 0.16, head[1] - 0.075 - 0.07 * open).x, W2(0, head[1] - 0.075 - 0.07 * open).y); octx.closePath(); octx.fill();
  octx.strokeStyle = '#0a0c10'; octx.lineWidth = 0.012 * k; octx.stroke();
  if (C.pant) { const tg = W2(head[0] + 0.15, head[1] - 0.15 * open); octx.fillStyle = '#e8607a'; octx.beginPath(); octx.ellipse(tg.x, tg.y, 0.025 * k, 0.04 * k * open, 0, 0, 7); octx.fill(); }
  // claws / paws (front near)
  octx.restore();
}

// ---------- 2D fx ----------
function dustKick(x, z, t, k = 1, seed = 0) { octx.save(); for (let i = 0; i < 6; i++) { const ph = (t * 2.4 + i / 6 + seed) % 1; const q = scrW(x - ph * 1.4, 0.05 + ph * 0.35, z + (rnd(i + seed * 9) - 0.5) * 0.4);
  const kk = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); octx.globalAlpha = k * 0.35 * (1 - ph); octx.fillStyle = '#d9b77a'; octx.beginPath(); octx.arc(q.x, q.y, (0.05 + 0.15 * ph) * kk, 0, 7); octx.fill(); } octx.restore(); }
function dustCloud(x, t, t0) { const d = t - t0; if (d < 0 || d > 1.6) return; const kq = scrW(x, 0.4, 0); const kk = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * kq.w.distanceTo(camera.position));
  octx.save(); for (let i = 0; i < 18; i++) { const a = rnd(i + 2) * Math.PI * 2, r = (0.2 + 0.7 * rnd(i + 5)) * easeOut(d / 0.6); const q = scrW(x + Math.cos(a) * r, 0.35 + Math.abs(Math.sin(a)) * r * 0.6, Math.sin(a) * 0.2);
  octx.globalAlpha = 0.9 * (1 - prog(d, 0.6, 1.6)); octx.fillStyle = i % 3 ? '#e6cd9c' : '#cfae72'; octx.strokeStyle = 'rgba(10,12,16,.6)'; octx.lineWidth = 4; octx.beginPath(); octx.arc(q.x, q.y, (0.22 + 0.2 * rnd(i + 8)) * kk * (0.6 + 0.6 * easeOut(d / 0.5)), 0, 7); octx.fill(); octx.stroke(); }
  octx.restore(); }
function speedLines(t, k, y0, hh, col) { if (k <= 0) return; octx.save(); octx.globalAlpha = 0.35 * k; octx.strokeStyle = col; octx.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const y = y0 + 40 + rnd(i) * (hh - 80), x = W - ((t * 2600 + rnd(i + 4) * W * 2) % (W * 1.6)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 120 + rnd(i + 3) * 160, y); octx.stroke(); } octx.restore(); }

// ---------- panel frame ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.catchT + 0.3, gq = clamp((t - P.catchT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.45 * gq + 0.25 * prog(t, 20.5, 22.6); octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col);
  text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.75)', 1, 1, 'left');
  octx.restore();
  const m = Math.max(0, Math.round(at(P.rx, Math.min(t, P.catchT)) - P.x0 - 2.0));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.catchT + 0.45, P.catchT + 0.65), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 120, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-125, -36, 250, 72, 10); octx.stroke();
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText('CAUGHT', 3, 3); octx.restore(); }
}
function pill(label, y, red, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}
function bigCaption(lines, t0, t1, t, y) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}

// ---------- render passes ----------
function setWorld(P, t, full) {
  ALL.forEach(Q => { Q.g.visible = Q === P; if (Q.ch) Q.ch.root.visible = Q === P; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.018;
  const sunC = new THREE.Color(P.sun); key.color.copy(sunC); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); hemi.groundColor.set(0x3a2a14);
  const out = P !== HERO && t >= P.catchT + 0.3; key.intensity = 2.4 * (out ? 0.8 : 1); hemi.intensity = 0.75;
  rim.color.setHex(P.hex); rim.intensity = out ? 1 : 6 + (full ? 6 : 0);
}
function lookFor(P, t) { const rx = at(P.rx, Math.min(t, P.catchT + 0.4)), cx = at(P.cx, Math.min(t, P.catchT + 0.4)); return (rx + cx) / 2 + 0.1; }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P, t, false); const mx = lookFor(P, t);
  const gp = at(P.rx, Math.min(t, P.catchT)) - at(P.cx, Math.min(t, P.catchT)); const cam = { cp: [mx, 0.72, 3.7 + 0.45 * gp], look: [mx, 0.6, 0], fov: 27 };
  key.position.set(mx + 10, 5, -14); key.target.position.set(mx, 0, 0); rim.position.set(at(P.rx, t) - 0.6, 1.2, 1.0);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, P.catchT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  const C = cheetahState(P, t); const caught = t >= P.catchT;
  if (!caught) { dustKick(at(P.rx, t), 0, t, 1, i); }
  if (C.mode === 'run') dustKick(C.x - 0.4, 0, t, 1.3, i + 3);
  // draw order: cheetah behind when leaping onto the runner
  drawCheetah(C, -0.15, t, null); drawSticks([P.ch], null, t);
  dustCloud(at(P.rx, P.catchT) - 0.1, t, P.catchT - 0.05);
  if (!caught) speedLines(t, (P.name === 'ADRENALINE' && t > D1 && t < 7.4 ? 1 : 0.35), offY, hh, P.col);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function renderHero(t) {
  const P = HERO; setWorld(P, t, true); const rx = at(P.rx, t), cx = at(P.cx, t);
  const rA = at(P.rx, Math.min(t, 24.4)); const mA = (rA + at(P.cx, Math.min(t, 24.4))) / 2; const ca = { cp: [mA + 0.6, 0.55, 8.0], look: [mA + 0.2, 1.15, 0], fov: 40 };
  const cxStop = at(P.cx, 30); const cb = { cp: [cxStop + 0.25, 0.6, 5.6], look: [cxStop + 0.25, 0.72, 0], fov: 40 };
  const u = ease(prog(t, 24.3, 25.4)); const cam = { cp: [lerp(ca.cp[0], cb.cp[0], u), lerp(ca.cp[1], cb.cp[1], u), lerp(ca.cp[2], cb.cp[2], u)], look: [lerp(ca.look[0], cb.look[0], u), lerp(ca.look[1], cb.look[1], u), 0], fov: lerp(42, 40, u) };
  // during the swing between the two angles keep the camera x continuous by following the runner first
  key.position.set(rx + 10, 4, -14); key.target.position.set(rx, 0, 0); rim.position.set(rx - 0.7, 1.3, 1.0);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.06 * pulse(t, D2, 0.4); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  const C = cheetahState(P, t);
  dustKick(rx, 0, t, 1, 7); if (C.run > 0.3) dustKick(C.x - 0.4, 0, t, C.run, 9);
  P.ch.glowK = 0.75;
  // nearer object drawn last
  const dR = new THREE.Vector3(rx, 0.6, 0).distanceTo(camera.position), dC = new THREE.Vector3(C.x, 0.6, -0.15).distanceTo(camera.position);
  if (dR < dC) { drawCheetah(C, -0.15, t, null); drawSticks([P.ch], null, t); } else { drawSticks([P.ch], null, t); drawCheetah(C, -0.15, t, null); }
  // red embers
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.85 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.6; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  ALL.forEach(P => placeRunner(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return;
      const off = lerp(W, 0, ap); octx.save(); octx.translate(off, 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.catchT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    // build-up: red light creeping in from the bottom
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) {
      const pa = prog(t, 0.3, 0.6); pill(clock(t), 180, false, pa, 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 8.6, 'RUN. THE CHEETAH IS COMING.', '#fff'], [8.8, 13.3, 'ADRENALINE RAN OUT.', '#ffb45a'], [13.6, 18.1, 'EGO LOOKED BACK.', '#d3a6ff'], [18.4, 21.0, 'MOTIVATION FADED.', '#8fcaff'], [21.2, 22.75, 'NOBODY OUTRUNS IT...', '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.25) * (1 - prog(t, b - 0.25, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) {
      const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text("DOESN'T SPRINT. DOESN'T STOP.", W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['THE CHEETAH', '#fff', 92], ['GAVE UP.', RED, 100]], 25.0, 26.95, t, 520);
      text("A cheetah can only sprint ~30 seconds.", W / 2, 1400, 40, 700, 'rgba(255,255,255,.9)', 1, prog(t, 25.4, 25.7) * (1 - prog(t, 26.7, 26.95)));
    }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego. Motivation. Adrenaline.', W / 2, 800 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    text('They all sprint.', W / 2, 880 - 20 * (1 - a1), 56, 700, '#9a9ca2', 1, prog(t, 27.4, 27.7));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 100px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('DISCIPLINE', 1, 0); octx.fillText('KEEPS RUNNING.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
