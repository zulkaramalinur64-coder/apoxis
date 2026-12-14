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
// ================= RUN FROM THE CHEETAH — Ego / Motivation / Adrenaline, traps, one escape, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const CV = 7;            // cheetah cruise speed (m/s)
const POINT = { lean: -0.12, head: -0.15, L: [0.1, -0.1, 0.1], R: [-0.1, 0, 0.1], aL: [0.4, 0.3, 1.5, 0], aR: [1.45, 0.12, 0.05, 0] };
const JUMP = { lean: 0.3, head: -0.15, py: 0, L: [1.25, -1.6, 0.08], R: [0.35, -0.5, 0.08], aL: [1.1, 0.35, 0.5, 0], aR: [-0.7, 0.25, 0.7, 0] };
const FLAIL = { lean: -0.3, head: 0.3, L: [0.6, -0.4, 0.1], R: [0.2, -0.2, 0.1], aL: [1.8, 0.8, 0.3, 0], aR: [2.4, 0.5, 0.2, 0] };
const LIE_HURT = { lean: 0, head: 0.25, L: [0.35, -0.7, 0.1], R: [0.1, -0.2, 0.08], aL: [1.2, 0.9, 0.4, 0], aR: [0.6, 1.4, 0.3, 0] };
const SLIDE = { lean: -0.05, head: 0.55, py: 0, L: [0.3, 0, 0.05], R: [0.55, -0.7, 0.06], aL: [-0.5, 0.3, 0.3, 0], aR: [2.6, 0.2, 0.2, 0] };
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };

// ---------- the three runners ----------
const gapE = t => t < D1 ? 2.0 : lerp(2.0, 2.5, ease(prog(t, D1, 7)));
const gapM0 = t => t < D1 ? 2.0 : 2.0 + 0.3 * Math.sin((t - D1) * 0.9) * prog(t, D1, 6);
const gapM = t => t < 13.8 ? gapM0(t) : lerp(gapM0(13.8), 2.8, ease(prog(t, 13.8, 14.6)));
const gapA = t => t < D1 ? 2.0 : t < 7 ? lerp(2.0, 3.0, easeOut(prog(t, D1, 7))) : t < 15.5 ? 3.0 + 0.15 * Math.sin((t - 7) * 1.3) * prog(t, 7, 8)
  : t < 19 ? lerp(3.0 + 0.15 * Math.sin(8.5 * 1.3), 2.6, ease(prog(t, 15.5, 19))) : t < 22.78 ? lerp(2.6, 1.2, Math.pow(prog(t, 19, 22.78), 1.3)) : t < 23 ? 1.2 : lerp(1.2, 3.0, easeOut(prog(t, 23, 23.9)));
const PANELS = [
  { name: 'EGO', sub: 'Runs to be seen.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.55, stamp: 'SPIKED',
    sky: ['#2a1650', '#c86fd8', '#ffd2f0'], sun: 0xff9be8, gap: gapE },
  { name: 'MOTIVATION', sub: 'Runs while it feels good.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 2000, outT: 15.3, stamp: 'EATEN',
    sky: ['#0c1d45', '#3f7fd0', '#cfe8ff'], sun: 0xbfe0ff, gap: gapM },
  { name: 'ADRENALINE', sub: 'Fast. Wild. Never stops.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 4000, outT: 99,
    sky: ['#3a1206', '#e0621c', '#ffd88a'], sun: 0xffb060, gap: gapA },
];
const [EGO, MOT, ADR] = PANELS;
const ALL = PANELS;
const lin = (P, t) => P.x0 + CV * t;
// obstacles (x on each strip)
EGO.spike = lin(EGO, 8.3) + gapE(8.3) + 0.62; EGO.beam = lin(EGO, 15) + 2.6;
MOT.spike = lin(MOT, 8.55) + gapM(8.55); MOT.hitX = lin(MOT, 14.95) + gapM(14.95); MOT.beam = MOT.hitX + 0.3; MOT.lieX = MOT.hitX - 0.5;
ADR.spike = lin(ADR, 8.55) + gapA(8.55); ADR.beam = lin(ADR, 15.0) + gapA(15.0);
ADR.grabT = 24.05;
// analytic positions [runner feet x, cheetah x]
EGO.pos = t => { const P = EGO; const rx = t < 8.3 ? lin(P, t) + gapE(t) : lin(P, 8.3) + gapE(8.3);
  const cx = t < 8.3 ? lin(P, t) : lerp(lin(P, 8.3), P.spike - 1.95, easeOut(prog(t, 8.3, 8.85))); return [rx, cx]; };
MOT.pos = t => { const P = MOT; const rx = t < 14.95 ? lin(P, t) + gapM(t) : lerp(P.hitX, P.lieX, easeOut(prog(t, 14.95, 15.35)));
  const cx = t < 15.0 ? lin(P, t) : lerp(lin(P, 15.0), P.lieX - 1.45, easeOut(prog(t, 15.0, 15.3))); return [rx, cx]; };
ADR.pos = t => { const P = ADR; const rx = lin(P, Math.min(t, 24.6)) + gapA(Math.min(t, 24.6)); const cE = lin(P, 25.05);
  const cx = t < 25.05 ? lin(P, t) : cE + CV * 0.8 / 3 * easeOut(prog(t, 25.05, 25.85)); return [rx, cx]; };

// ---------- precomputed tracks (for gait phases) ----------
const DT = 1 / 240, NS = Math.ceil(31 / DT);
function track(P) {
  P.rx = new Float32Array(NS); P.cx = new Float32Array(NS); P.rph = new Float32Array(NS); P.cph = new Float32Array(NS); P.rv = new Float32Array(NS);
  let rph = 0, cph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT; const [rx, cx] = P.pos(t);
    P.rx[k] = rx; P.cx[k] = cx;
    const rv = k ? (rx - P.rx[k - 1]) / DT : CV; const cv = k ? (cx - P.cx[k - 1]) / DT : CV; P.rv[k] = rv;
    rph += Math.max(0, Math.abs(rv)) * DT * Math.PI / 1.15; cph += Math.max(0, cv) * DT * 2 * Math.PI / 3.6; P.rph[k] = rph; P.cph[k] = cph; }
}
ALL.forEach(track);
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };
// cheetah crossing times of the obstacles
PANELS.forEach(P => { P.cSpikeT = (P.spike - P.x0) / CV; P.cBeamT = (P.beam - P.x0) / CV; });
const arc = (t, tc, w, h) => { const u = prog(t, tc - w, tc + w); return u > 0 && u < 1 ? h * Math.sin(Math.PI * u) : 0; };

EGO.cSpikeT = EGO.cBeamT = 99; MOT.cBeamT = 99;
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

// ---------- traps: spike bed + slide-under log ----------
const plankM = std(0x3b2a1c, 0.85), spikeM = std(0xb8bcc4, 0.25, 0.85, { flatShading: true }), logM = std(0x5a3d26, 0.9, 0, { flatShading: true }), postM = std(0x3a2a1e, 0.9);
const signM = std(0xffc21a, 0.6, 0, { emissive: 0x6a4a00, emissiveIntensity: 0.4 });
const spikeGeo = new THREE.ConeGeometry(0.045, 0.27, 6);
function makeTraps(P) {
  const g = P.g;
  // spike bed
  const pl = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 1.0), plankM); pl.position.set(P.spike, 0.035, 0); pl.castShadow = pl.receiveShadow = true; g.add(pl);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(spikeGeo, spikeM); s.position.set(P.spike - 0.64 + i * 0.16 + (j % 2) * 0.08, 0.07 + 0.135, -0.4 + j * 0.2); s.castShadow = true; g.add(s); }
  // warning sign
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), postM); sp.position.set(P.spike - 1.4, 0.5, -0.9); g.add(sp);
  const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 3), signM); sg.rotation.set(Math.PI / 2, 0, Math.PI / 2); sg.position.set(P.spike - 1.4, 1.0, -0.88); sg.rotation.order = 'ZXY'; g.add(sg);
  // log beam on two posts (slide under it)
  const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 2.2, 9), logM); lg.rotation.x = Math.PI / 2; lg.position.set(P.beam, 0.79, -0.1); lg.castShadow = true; g.add(lg);
  for (const z of [-1.1, 0.9]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.0, 7), postM); po.position.set(P.beam, 0.5, z); po.castShadow = true; g.add(po); }
}
ALL.forEach(makeTraps);

// ---------- the helicopter (ADRENALINE's way out) ----------
const heli = new THREE.Group(); ADR.g.add(heli); heli.visible = false;
{ const hbM = std(0x1b1e24, 0.35, 0.6), hoM = std(0xff8a10, 0.5, 0.2, { emissive: 0xff5a00, emissiveIntensity: 0.7 }), glM = std(0x1d3346, 0.08, 0.9, { emissive: 0x0f2a40, emissiveIntensity: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), hbM); body.scale.set(1.25, 0.62, 0.6); body.castShadow = true; heli.add(body);
  const band = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 6), hoM); band.scale.set(1.262, 0.13, 0.612); band.position.y = -0.1; heli.add(band);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), glM); gl.scale.set(0.62, 0.42, 0.52); gl.position.set(0.72, 0.12, 0); heli.add(gl);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 2.3, 10), hbM); boom.rotation.z = Math.PI / 2; boom.position.set(-2.1, 0.18, 0); boom.castShadow = true; heli.add(boom);
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.07), hoM); st.position.set(-2.0, 0.3, 0.16); st.rotation.z = -0.04; heli.add(st);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.06), hbM); fin.position.set(-3.15, 0.5, 0); fin.rotation.z = -0.35; heli.add(fin);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.01, 24), new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.06, depthWrite: false })); tr.rotation.x = Math.PI / 2; tr.position.set(-3.15, 0.5, 0.09); heli.add(tr);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 8), hbM); mast.position.set(0, 0.72, 0); heli.add(mast);
  const rot = new THREE.Group(); rot.position.set(0, 0.9, 0); heli.add(rot); heli.rot = rot; heli.tr = tr;
  for (const a of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.03, 0.15), hbM); b.rotation.y = a; rot.add(b); }
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.01, 48), new THREE.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0.1, depthWrite: false })); disc.position.y = 0.9; heli.add(disc);
  for (const z of [-0.48, 0.48]) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 8), hbM); sk.rotation.z = Math.PI / 2; sk.position.set(0.1, -0.9, z); heli.add(sk);
    for (const x of [-0.45, 0.6]) { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), hbM); s2.position.set(x, -0.7, z * 0.85); s2.rotation.x = z > 0 ? -0.35 : 0.35; heli.add(s2); } }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a3d })); lamp.position.set(-3.3, 0.85, 0); heli.add(lamp); heli.lamp = lamp;
  heli.scale.setScalar(0.85); }
const LAD = 1.9, DOOR = [-0.25, -0.55, 0.5], HZ = -0.5;
// grab point (hands) and the helicopter's path
ADR.G = [at(ADR.rx, ADR.grabT) + 0.12, 2.0];
const TH0 = 0.2;
const H24 = [ADR.G[0] + LAD * Math.sin(TH0) - DOOR[0] * 0.85, ADR.G[1] + LAD * Math.cos(TH0) - DOOR[1] * 0.85];
const VH = 7.5;
function heliPos(t) {
  const d = t - ADR.grabT;
  if (d < 0) return { x: H24[0] + VH * d, y: H24[1] + 2.6 * (1 - easeOut(prog(t, 22.7, 23.75))) + 0.05 * Math.sin(t * 3), tilt: -0.12 };
  const T1 = (VH - 1.2) / 4.4; const x = d < T1 ? VH * d - 2.2 * d * d : VH * T1 - 2.2 * T1 * T1 + 1.2 * (d - T1);
  return { x: H24[0] + x, y: H24[1] + 1.6 * Math.pow(d, 1.6) + 0.05 * Math.sin(t * 3), tilt: lerp(-0.12, 0.08, ease(prog(d, 0, 1.4))) };
}
function placeHeli(t) {
  heli.visible = t > 22.5; if (!heli.visible) return;
  const h = heliPos(t); heli.position.set(h.x, h.y, HZ); heli.rotation.set(0, 0, h.tilt); heli.rot.rotation.y = t * 28; heli.tr.rotation.y = t * 40;
  heli.updateMatrixWorld(true); }
const _door = new THREE.Vector3();
function ladderTop() { _door.set(...DOOR); heli.localToWorld(_door); return [_door.x, _door.y, 0]; }
function ladderAngle(t) { const d = t - ADR.grabT; if (d < 0) return TH0 + 0.04 * Math.sin(t * 4.2); return TH0 + 0.22 * ease(prog(d, 0, 0.5)) * (1 - 0.5 * prog(d, 1, 2)) + 0.1 * Math.sin(d * 4.5) * Math.exp(-d * 0.8); }
function ladderBottom(t) { const T = ladderTop(), th = ladderAngle(t); return [T[0] - LAD * Math.sin(th), T[1] - LAD * Math.cos(th), 0]; }

// ---------- runners ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
function runPose(ph, k = 1, tired = 0) { const p = gaitPose(ph, true); p.lean = lerp(0.12, 0.28, k) + 0.15 * tired; p.head = -0.1 + 0.25 * tired; return p; }
// lie / tilt backwards: dir=+1 faces +x (head ends toward -x), dir=-1 faces -x
function tiltBack(ch, pos, b, dir) { orient(ch, [dir * Math.cos(b), Math.sin(b), 0], [-dir * Math.sin(b), Math.cos(b), 0]); ch.root.position.set(...pos); }
const _hm = new THREE.Vector3();
const handsMid = ch => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return _hm.addVectors(a, b).multiplyScalar(0.5); };
function placeRunner(P, t) {
  const ch = P.ch; ch.tag = null; ch.tagLift = 0; P.say = null; ch.grey = 0; ch.hidden = false; ch.root.visible = true; ch.root.quaternion.identity(); ch.root.scale.setScalar(1);
  const rx = at(P.rx, t), ph = at(P.rph, t), v = at(P.rv, t);
  if (P === EGO) {
    if (t < 7.3) { applyPose(ch, runPose(ph, clamp(v / 9))); standAt(ch, [rx, 0.02, 0], [1, 0, 0]); return; }
    if (t < 8.3) { const u = ease(prog(t, 7.3, 7.6)); const fwd = [Math.cos(Math.PI * u), 0, Math.sin(Math.PI * u) * 0.3];
      const gp = gaitPose(u > 0.5 ? -ph : ph, true); const p = mixPose(runPose(ph, 1), { ...POINT, L: gp.L, R: gp.R, py: -0.02 * Math.abs(Math.sin(t * 9)) }, u);
      applyPose(ch, p); standAt(ch, [rx, 0.02, 0], fwd); P.say = ["CAN'T CATCH ME!", '#e3c6ff', prog(t, 7.45, 7.6) * (1 - prog(t, 8.3, 8.4))]; return; }
    // trips on the edge, falls backwards onto the spikes
    const u = prog(t, 8.3, 8.55), b = Math.PI / 2 * Math.pow(u, 1.6);
    if (t < 8.55) { applyPose(ch, mixPose(POINT, FLAIL, ease(u * 1.5))); tiltBack(ch, [rx, 0.02 + 0.28 * u, 0], b, -1); return; }
    const d = t - 8.55; const tw = Math.exp(-d * 2.5) * Math.sin(d * 30) * 0.15;
    applyPose(ch, mixPose(FLAIL, { ...LIE_HURT, head: 0.25 + tw }, ease(prog(d, 0, 0.3)))); tiltBack(ch, [rx, 0.3, 0], Math.PI / 2 + 0.05 * Math.exp(-d * 4) * Math.sin(d * 25), -1);
    ch.grey = clamp((d - 0.6) / 0.6); 
    return; }
  if (P === MOT) {
    if (t < 14.7) { let p = runPose(ph, clamp(v / 9)); const y = arc(t, 8.55, 0.3, 0.55); if (y > 0) p = mixPose(p, JUMP, Math.sin(Math.PI * prog(t, 8.25, 8.85)));
      if (t > 13.8) { p.lean += 0.1; } applyPose(ch, p); standAt(ch, [rx, 0.02 + y, 0], [1, 0, 0]);
      if (t > 13.9 && t < 14.7) { P.say = ['JUST JUMP IT!', '#bfe2ff', prog(t, 13.9, 14.05)]; } return; }
    if (t < 14.95) { const u = prog(t, 14.7, 14.95); applyPose(ch, mixPose(runPose(ph), JUMP, ease(u * 2))); standAt(ch, [rx, 0.02 + 0.42 * Math.sin(Math.PI / 2 * u), 0], [1, 0, 0]); return; }
    // smacks into the log, falls on his back
    const u = prog(t, 14.95, 15.35); if (t > 15.55) { ch.hidden = true; ch.root.visible = false; return; }
    applyPose(ch, mixPose(FLAIL, LIE_HURT, ease(u))); tiltBack(ch, [rx, lerp(0.44, 0.07, ease(u)), 0], Math.PI / 2 * ease(u), 1); ch.grey = prog(t, 15.2, 15.5); return; }
  // ADRENALINE
  if (t < 23.8) { const tired = prog(t, 19, 22.6) * (t < 23 ? 1 : 1 - prog(t, 23, 23.3)); let p = runPose(ph, clamp(v / 9), tired);
    if (t > D1 && t < 7) p.lean = 0.42; if (t >= 23) p.lean = 0.45;
    const y = arc(t, 8.55, 0.3, 0.55); if (y > 0) p = mixPose(p, JUMP, Math.sin(Math.PI * prog(t, 8.25, 8.85)));
    // slide under the log
    const su = prog(t, 14.6, 15.4); const sk = su > 0 && su < 1 ? Math.min(1, su / 0.2, (1 - su) / 0.2) : 0;
    if (sk > 0) { p = mixPose(p, SLIDE, ease(sk)); applyPose(ch, p); tiltBack(ch, [rx, 0.02, 0], 1.12 * ease(sk), 1); return; }
    applyPose(ch, p); standAt(ch, [rx, 0.02 + y, 0], [1, 0, 0]); return; }
  // jump and grab the ladder, then hang on while it lifts off
  const u = prog(t, 23.8, ADR.grabT); const pose = mixPose(runPose(ph, 1), HANG, ease(u));
  const sw = t > ADR.grabT ? 0.35 * Math.sin((t - ADR.grabT) * 7) * Math.exp(-(t - ADR.grabT) * 1.2) : 0;
  pose.L = [pose.L[0] + sw, pose.L[1], pose.L[2]]; pose.R = [pose.R[0] - sw, pose.R[1], pose.R[2]];
  applyPose(ch, pose);
  const jy = 0.5 * Math.sin(Math.PI / 2 * u), jumpPos = [rx, 0.02 + jy, 0];
  const th = t > ADR.grabT ? ladderAngle(t) * 0.6 : 0; orient(ch, [Math.cos(th), -Math.sin(th), 0], [Math.sin(th), Math.cos(th), 0]);
  ch.root.position.set(0, 0, 0); const hm = handsMid(ch).clone(); const B = ladderBottom(t); const hangPos = [B[0] - hm.x, B[1] - hm.y, 0];
  const k = ease(prog(t, 23.92, ADR.grabT)); ch.root.position.set(lerp(jumpPos[0], hangPos[0], k), lerp(jumpPos[1], hangPos[1], k), 0);
}

// ---------- the cheetah (2D, drawn from projected 3D points) ----------
const SPOTS = Array.from({ length: 46 }, (_, i) => [rnd(i + 3), 0.12 + rnd(i + 17) * 0.75, 0.6 + rnd(i + 31) * 0.6]);
function cheetahState(P, t) {
  const cx = at(P.cx, t), ph = at(P.cph, t);
  if (P === EGO && t > 8.3) { const r = 1 - prog(t, 8.3, 8.85); return { x: cx, y: 0, ph, mode: r > 0.05 ? 'run' : 'stand', run: r, pant: prog(t, 8.8, 9.2) }; }
  if (P === MOT && t > 15.0) { if (t < 15.3) return { x: cx, y: 0.5 * Math.sin(Math.PI * prog(t, 15.0, 15.3)), ph: 0.15, mode: 'leap', run: 1 };
    return { x: cx, y: 0, ph: 0, mode: 'stand', run: 0, pant: prog(t, 16.6, 17.0) }; }
  if (P === ADR && t > 24.45) { if (t < 25.05) return { x: cx, y: 1.0 * Math.sin(Math.PI * prog(t, 24.45, 25.05)), ph: 0.15, mode: 'leap', run: 1 };
    const r = 1 - prog(t, 25.05, 25.85); return { x: cx, y: 0, ph, mode: r > 0.05 ? 'run' : 'stand', run: Math.max(0.3, r), pant: prog(t, 25.7, 26.1) }; }
  const ys = arc(t, P.cSpikeT, 0.3, 0.6), yb = arc(t, P.cBeamT, 0.38, 1.15);
  if (ys > 0 || yb > 0) return { x: cx, y: ys + yb, ph: 0.15, mode: 'leap', run: 1 };
  return { x: cx, y: 0, ph, mode: 'run', run: 1 };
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

const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.3, q.w.distanceTo(camera.position)));
// ---------- EGO on the spikes: cartoon blood ----------
const BLOOD = '#c8102a';
function bloodPool(P, t) { const d = t - 8.55; if (d < 0) return; octx.save();
  for (let i = 0; i < 6; i++) { const q = scrW(P.spike - 0.5 + i * 0.2 + (rnd(i + 40) - 0.5) * 0.1, 0.075, (rnd(i + 41) - 0.5) * 0.5); const r = (0.08 + 0.08 * rnd(i + 42)) * easeOut(prog(d, 0.15 + i * 0.07, 1.4 + i * 0.1)) * kAt(q);
    if (r < 0.5) continue; octx.fillStyle = BLOOD; octx.strokeStyle = 'rgba(60,0,8,.8)'; octx.lineWidth = 2; octx.beginPath(); octx.ellipse(q.x, q.y, r, r * 0.32, 0, 0, 7); octx.fill(); octx.stroke(); }
  // drips running down the plank edge
  for (let i = 0; i < 4; i++) { const u = prog(d, 0.5 + i * 0.25, 1.6 + i * 0.3); if (u <= 0) continue; const x = P.spike - 0.45 + i * 0.3; const a = scrW(x, 0.07, 0.5), b = scrW(x, 0.07 - 0.065 * u, 0.5);
    octx.strokeStyle = BLOOD; octx.lineWidth = 0.025 * kAt(a); octx.lineCap = 'round'; octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(b.x, b.y); octx.stroke(); }
  octx.restore(); }
function bloodFront(P, t) { const d = t - 8.55; if (d < 0) return; octx.save();
  // spike tips poking through
  for (const [dx, h] of [[-0.36, 0.2], [-0.02, 0.24], [0.3, 0.18]]) { const a = scrW(P.spike + dx - 0.04, 0.33, 0.05), b = scrW(P.spike + dx + 0.04, 0.33, 0.05), c = scrW(P.spike + dx, 0.33 + h * easeOut(prog(d, 0, 0.08)), 0.05);
    octx.fillStyle = '#c9ccd2'; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(a.x, a.y); octx.lineTo(c.x, c.y); octx.lineTo(b.x, b.y); octx.closePath(); octx.fill(); octx.stroke();
    octx.fillStyle = BLOOD; octx.beginPath(); octx.moveTo(lerp(a.x, c.x, 0.45), lerp(a.y, c.y, 0.45)); octx.lineTo(c.x, c.y); octx.lineTo(lerp(b.x, c.x, 0.45), lerp(b.y, c.y, 0.45)); octx.closePath(); octx.fill(); }
  // droplets
  for (let i = 0; i < 18; i++) { const t0 = 0.02 * (i % 4), dd = d - t0; if (dd < 0 || dd > 1.1) continue; const vx = (rnd(i + 60) - 0.5) * 2.2, vy = 1.4 + 2.0 * rnd(i + 61);
    const y = 0.4 + vy * dd - 4.9 * dd * dd; if (y < 0.08) continue; const q = scrW(P.spike - 0.3 + 0.6 * rnd(i + 62) + vx * dd, y, (rnd(i + 63) - 0.5) * 0.4); const r = (0.018 + 0.02 * rnd(i + 64)) * kAt(q);
    octx.fillStyle = BLOOD; octx.strokeStyle = 'rgba(40,0,6,.9)'; octx.lineWidth = 2; octx.beginPath(); octx.arc(q.x, q.y, r, 0, 7); octx.fill(); octx.stroke(); }
  octx.restore(); }
// ---------- MOTIVATION gets eaten: dust fight + flying shoe + burp ----------
function eatFx(P, t) {
  dustCloud(P.lieX - 0.9, t, 15.25);
  const d = t - 15.25; if (d > 0 && d < 1.3) { octx.save(); octx.strokeStyle = '#fff'; octx.lineWidth = 5; octx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const ph = (d * 3 + i / 5) % 1; const q = scrW(P.lieX - 0.9 + (rnd(i + 70) - 0.5) * 1.4, 0.5 + rnd(i + 71) * 0.7, 0.3); const s = 0.08 * kAt(q) * Math.sin(ph * Math.PI);
      octx.globalAlpha = 0.9 * (1 - prog(d, 0.9, 1.3)); octx.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + i; octx.moveTo(q.x - Math.cos(a) * s, q.y - Math.sin(a) * s); octx.lineTo(q.x + Math.cos(a) * s, q.y + Math.sin(a) * s); } octx.stroke(); }
    octx.restore(); }
  const u = prog(t, 15.5, 16.5); if (u > 0 && u < 1) { const x = P.lieX - 0.8 + 1.9 * u, y = 0.6 + 2.6 * u - 2.9 * u * u; const q = scrW(x, Math.max(0.05, y), 0.4); const k = kAt(q);
    octx.save(); octx.translate(q.x, q.y); octx.rotate(u * 9); octx.lineWidth = Math.max(3, 0.02 * k); octx.strokeStyle = DARK; octx.fillStyle = '#f6f7fa';
    octx.beginPath(); octx.roundRect(-0.12 * k, -0.035 * k, 0.24 * k, 0.07 * k, 0.03 * k); octx.fill(); octx.stroke(); octx.beginPath(); octx.roundRect(-0.12 * k, -0.09 * k, 0.11 * k, 0.07 * k, 0.03 * k); octx.fill(); octx.stroke();
    octx.fillStyle = MOT.col; octx.fillRect(-0.06 * k, -0.02 * k, 0.12 * k, 0.018 * k); octx.restore(); }
  const ba = prog(t, 17.1, 17.25) * (1 - prog(t, 17.9, 18.1)); if (ba > 0 && !CLEAN) { const q = scrW(P.lieX - 1.45 + 0.9, 1.25 + 0.15 * prog(t, 17.1, 18.1), 0); text('*BURP*', q.x, q.y, 34, 900, '#fff', 3, ba, 'center'); }
}
// ---------- rope ladder + downwash ----------
function drawLadder(t) { if (!heli.visible) return; const T = ladderTop(), B = t >= ADR.grabT ? ladderBottom(t) : ladderBottom(t);
  const a = scrW(...T), b = scrW(...B); const k = kAt(b); const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = 0.13 * k;
  octx.save(); octx.lineCap = 'round';
  for (const pass of [0, 1]) { octx.strokeStyle = pass ? '#d8b27a' : DARK; octx.lineWidth = pass ? Math.max(2, 0.025 * k) : Math.max(5, 0.025 * k + 5);
    octx.beginPath(); for (const s of [-1, 1]) { octx.moveTo(a.x + nx * w * s, a.y + ny * w * s); octx.lineTo(b.x + nx * w * s, b.y + ny * w * s); }
    const n = Math.round(LAD / 0.25); for (let i = 1; i <= n; i++) { const f = i / n; const cx = lerp(a.x, b.x, f), cy = lerp(a.y, b.y, f); octx.moveTo(cx - nx * w, cy - ny * w); octx.lineTo(cx + nx * w, cy + ny * w); } octx.stroke(); }
  octx.restore(); }
function downwash(t) { if (!heli.visible) return; const h = heliPos(t); const s = clamp(1 - (h.y - 4) / 5); if (s <= 0) return; octx.save();
  for (let i = 0; i < 22; i++) { const ph = (t * 1.6 + rnd(i + 80)) % 1, side = i % 2 ? 1 : -1; const q = scrW(h.x + side * (0.3 + 3.2 * ph), 0.08 + 0.5 * ph * rnd(i + 81), (rnd(i + 82) - 0.5) * 2); const r = (0.08 + 0.25 * ph) * kAt(q);
    octx.globalAlpha = 0.22 * s * Math.sin(ph * Math.PI); octx.fillStyle = '#e8c98a'; octx.beginPath(); octx.arc(q.x, q.y, r, 0, 7); octx.fill(); }
  octx.restore(); }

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
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col);
  text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.75)', 1, 1, 'left');
  octx.restore();
  const m = Math.max(0, Math.round(at(P.rx, Math.min(t, P.outT)) - P.x0 - 2.0));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 120, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-125, -36, 250, 72, 10); octx.stroke();
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore();
}
function bigCaption(lines, t0, t1, t, y) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : col === ADR.col ? 'rgba(255,150,30,.8)' : null));
  octx.restore();
}

// ---------- render passes ----------
function setWorld(P, t, full) {
  ALL.forEach(Q => { Q.g.visible = Q === P; if (Q.ch) Q.ch.root.visible = Q === P && !Q.ch.hidden; });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = full ? 0.012 : 0.018;
  const sunC = new THREE.Color(P.sun); key.color.copy(sunC); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); hemi.groundColor.set(0x3a2a14);
  const out = t >= P.outT + 0.3; key.intensity = 2.4 * (out ? 0.8 : 1); hemi.intensity = 0.75;
  rim.color.setHex(P.hex); rim.intensity = out ? 1 : 6 + (full ? 6 : 0);
}
function lookFor(P, t) { const tt = Math.min(t, P.outT + 0.4); const rx = at(P.rx, tt), cx = at(P.cx, tt); return (rx + cx) / 2 + 0.1; }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P, t, false); const mx = lookFor(P, t);
  const tt = Math.min(t, P.outT); const gp = at(P.rx, tt) - at(P.cx, tt); const cam = { cp: [mx, 0.8, 4.1 + 0.45 * gp], look: [mx, 0.72, 0], fov: 27 };
  key.position.set(mx + 10, 5, -14); key.target.position.set(mx, 0, 0); rim.position.set(at(P.rx, t) - 0.6, 1.2, 1.0);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.07 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  const C = cheetahState(P, t); const down = t >= P.outT - 0.25;
  if (!down) dustKick(at(P.rx, t), 0, t, 1, i);
  if (C.mode === 'run') dustKick(C.x - 0.4, 0, t, 1.3 * C.run, i + 3);
  if (P === EGO) bloodPool(P, t);
  if (P === MOT && t > 15.0) { drawSticks([P.ch], null, t); drawCheetah(C, -0.15, t, null); }
  else { drawCheetah(C, -0.15, t, null); drawSticks([P.ch], null, t); }
  if (P === EGO) bloodFront(P, t);
  if (P === MOT) eatFx(P, t);
  if (P.say && P.say[2] > 0 && !CLEAN) { const q = scr(P.ch.neck, 0, 0.2, 0); text(P.say[0], q.x - 70, q.y - 0.12 * kAt(q), 34, 900, P.say[1], 3, P.say[2], 'right', 'rgba(0,0,0,.9)'); }
  if (!down) speedLines(t, (P === ADR && t > D1 && t < 7.4 ? 1 : 0.35), offY, hh, P.col);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
const camMid = t => (at(ADR.rx, t) + at(ADR.cx, t)) / 2 + 0.35;
function renderFinal(t) {
  const P = ADR, g = ADR.grabT; setWorld(P, t, true);
  let m, ly; if (t < g) { m = camMid(t); ly = 2.75; } else { m = camMid(g) + 6 * easeOut(prog(t, g, g + 2.0)); ly = 2.75 + 1.6 * ease(prog(t, g, g + 2.0)); }
  const cam = { cp: [m, 1.9, 9.6], look: [m, ly, 0], fov: 46 };
  key.position.set(m + 10, 5, -14); key.target.position.set(m, 0, 0); rim.position.set(at(P.rx, Math.min(t, g)) - 0.7, 1.3, 1.0);
  ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.06 * pulse(t, D2, 0.4) + 0.05 * pulse(t, g, 0.3) + (heli.visible ? 0.012 : 0); const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  const C = cheetahState(P, t);
  downwash(t);
  if (t < 23.8) dustKick(at(P.rx, t), 0, t, 1, 7); if (C.mode === 'run' && C.run > 0.3) dustKick(C.x - 0.4, 0, t, C.run, 9);
  P.ch.glowK = 0.75;
  drawLadder(t); drawCheetah(C, -0.15, t, null); drawSticks([P.ch], null, t);
  if (t < g) speedLines(t, 0.5, 0, H, P.col);
  // orange embers
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.85 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.6; octx.fillStyle = '#ffa030'; octx.shadowColor = '#ff8a10'; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
}
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  placeHeli(t); ALL.forEach(P => placeRunner(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return;
      const off = lerp(W, 0, ap); octx.save(); octx.translate(off, 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.outT, 0.18); if (f > 0.01) overlay(P === EGO ? '#ff2a3d' : '#fff', f * (P === EGO ? 0.6 : 1), panelY(i), PH); });
    // build-up: red light creeping in from the bottom
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) {
      const pa = prog(t, 0.3, 0.6); pill(clock(t), 180, null, pa, 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 7.2, 'RUN. THE CHEETAH IS COMING.', '#fff'], [7.3, 8.5, 'TRAP AHEAD!', '#ffd23a'], [8.7, 13.6, 'EGO NEVER LOOKED AHEAD.', '#d3a6ff'],
        [13.8, 14.9, 'SLIDE UNDER!', '#ffd23a'], [15.2, 18.9, 'MOTIVATION JUMPED. WRONG MOVE.', '#8fcaff'], [19.1, 21.0, 'ONE LEFT.', '#ffb45a'], [21.1, 22.75, "HE'S RUNNING ON EMPTY...", '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('EVERYONE FALLS. ONE ESCAPES.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderFinal(t);
    if (!CLEAN) {
      const hy = TT ? 230 : 190;
      pill('ADRENALINE', hy, ADR.col, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 460);
      text('NEVER STOPS. NEVER LOOKS BACK.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7) * (1 - prog(t, 24.9, 25.1)));
      bigCaption([['GRAB IT!', '#fff', 96]], 23.55, 24.25, t, (TT ? 230 : 190) + 230);
      bigCaption([['HE GOT', '#fff', 104], ['OUT.', ADR.col, 120]], 25.3, 26.95, t, 1120);
    }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3) + 0.25 * pulse(t, ADR.grabT, 0.15));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego looked back.', W / 2, 760 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    text('Motivation jumped too soon.', W / 2, 840 - 20 * (1 - a1), 56, 700, '#9a9ca2', 1, prog(t, 27.4, 27.7));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 100px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('ADRENALINE', 1, 0); octx.fillText('GOT OUT.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
