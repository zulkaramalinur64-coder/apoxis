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
// ================= NOBODY CLAPS ON DAY 47 — run when nobody claps. 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
const V = 2.2;                       // run speed
const SEGS = [ // [t0, t1, x start, day, sky]
  [0, 12, 0, 1], [12, 16, 80, 7], [16, 20, 160, 20], [20, 24, 240, 33], [24, 44, 320, 47]];
const FIN = 500;
const segOf = t => SEGS.find(s => t >= s[0] && t < s[1]) || SEGS[SEGS.length - 1];

// ---------- materials / textures ----------
const hemi = new THREE.HemisphereLight(0xfff0e0, 0x202030, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe0c0, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -4, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xff2a3d, 6, 6, 1.5); scene.add(rim);
const lampL = new THREE.SpotLight(0xffd9a0, 0, 12, 0.8, 0.6, 1.4); lampL.castShadow = true; scene.add(lampL, lampL.target);
const asphalt = noiseTex('#34363c', 26000, 0.2); asphalt.repeat.set(80, 2);
const pave = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8a8780'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(300, 2);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#5a5048'; g.fillRect(0, 0, w, h); for (let y = 0; y < 14; y++) for (let x = 0; x < 5; x++) { const on = Math.random() < 0.35; g.fillStyle = on ? '#ffd890' : '#2a2c34'; g.fillRect(16 + x * 48, 18 + y * 35, 28, 22); } });
const world = new THREE.Group(); scene.add(world);
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(700, 5), std(0xffffff, 0.75, 0, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(250, 0, 1.2); road.receiveShadow = true; world.add(road);
  const sw = box(700, 0.12, 2.4, std(0xffffff, 0.9, 0, { map: pave }), 250, 0.06, -2.1, world); sw.receiveShadow = true; box(700, 0.14, 0.14, std(0xb8b4ac, 0.8), 250, 0.07, -0.9, world);
  for (let x = -10; x < 680; x += 3) box(1.4, 0.005, 0.1, std(0xe8e4da, 0.7), x, 0.004, 1.6, world);
  const bM = [std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.0 }), std(0xffffff, 0.9, 0, { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.0 })];
  world.bM = bM;
  for (let x = -10; x < 680; x += 7.5) { const h = 5 + rnd(x) * 9; const b = new THREE.Mesh(new THREE.BoxGeometry(7, h, 5), bM[Math.round(rnd(x + 1))]); b.position.set(x, h / 2, -6); world.add(b); }
  world.lamps = []; const pM = std(0x22252a, 0.5, 0.5); const hM = new THREE.MeshBasicMaterial({ color: 0xfff0c8 }); world.lampHead = hM;
  for (let x = 2; x < 680; x += 9) { box(0.08, 3.4, 0.08, pM, x, 1.7, -1.1, world); box(0.06, 0.06, 0.7, pM, x, 3.4, -0.8, world); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.2), hM); hd.position.set(x, 3.36, -0.5); world.add(hd); world.lamps.push(x); }
  const trM = std(0x3a6a3a, 1, 0, { flatShading: true }), tkM = std(0x4a3626, 1); world.trees = [];
  for (let x = 6.5; x < 680; x += 9) { if (x > FIN - 32 && x < FIN + 22) continue; world.trees.push(box(0.12, 1.2, 0.12, tkM, x, 0.6, -2.6, world)); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), trM); c.position.set(x, 1.7, -2.6); c.scale.y = 1.3; world.add(c); world.trees.push(c); }
  // finish line
  const fM = std(0xf2f2f2, 0.5), rM = std(0xd81e30, 0.5);
  for (const z of [-1.0, 2.6]) box(0.25, 3.2, 0.25, fM, FIN, 1.6, z, world);
  const ban = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#d81e30'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 110px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH', w / 2, h / 2 + 6);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(i * 64, 0, 64, 14); g.fillRect(i * 64 + 32 * 0, h - 14, 64, 14); } });
  const bn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 3.8), [rM, rM, rM, rM, std(0xffffff, 0.6, 0, { map: ban }), std(0xffffff, 0.6, 0, { map: ban })]); bn.rotation.y = Math.PI / 2; bn.position.set(FIN, 3.1, 0.8); world.add(bn);
  bn.rotation.y = 0; bn.geometry = new THREE.BoxGeometry(0.2, 0.6, 3.8); bn.material = [std(0xffffff, 0.6, 0, { map: ban }), std(0xffffff, 0.6, 0, { map: ban }), rM, rM, rM, rM];
  for (let x = FIN - 30; x < FIN + 20; x += 1.6) { box(1.5, 0.9, 0.06, std(Math.round(x) % 2 ? 0xd81e30 : 0xf2f2f2, 0.6), x, 0.55, -0.95, world); }
}
// ---------- characters ----------
const hero = makeChar(true); setBulk(hero, 0.3);
const crowdC = [0, 1, 2, 3, 4, 5].map(i => { const c = makeChar(false); setBulk(c, 0.1 + 0.1 * (i % 3)); c.fat = i === 3 ? 0.4 : 0; c.glowK = 0.25; c.glowCol = 'rgba(255,255,255,0.3)'; return c; });
const ALLC = [hero, ...crowdC];
const CLAPP = (t, k = 1) => { const c = 0.3 * Math.abs(Math.sin(t * 9 + k)); return { lean: 0.02, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [1.2, 0.1 + c, 1.0, 0], aR: [1.2, 0.1 + c, 1.0, 0] }; };
const CHEER = (t, k = 0) => ({ lean: -0.05, head: -0.3, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.25 + 0.2 * Math.sin(t * 8 + k), 2.5, 0, 0.2], aR: [0.25 - 0.2 * Math.sin(t * 8 + k), 2.5, 0, 0.2] });
const PHONE = t => ({ ...STAND, head: 0.5, aR: [1.3, 0.2, 1.5, 0], aL: [0.3, 0.2, 0.6, 0] });
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const SAY = [];
// clappers per segment: [dx, z, pose-type, sign]
const CROWDS = { 1: [[4, -1.4, 'cheer', 'GO!'], [5, -1.9, 'clap'], [7.5, -1.5, 'clap', 'PROUD OF YOU!'], [9, -2.0, 'cheer'], [12, -1.5, 'clap'], [13.2, -1.9, 'clap']],
  7: [[3.5, -1.5, 'clap'], [5.2, -1.8, 'clap0'], [6.5, -1.5, 'stand']], 20: [[4.5, -1.6, 'phone']], 33: [], 47: [] };
// hero x along the run
function heroX(t) { const s = segOf(t); const x0 = s[2], t0 = s[0];
  if (t < D2) { if (s[3] !== 47) return x0 + V * (t - t0) + (t0 === 0 ? 0 : 0);
    // day 47: run, stop under a lamp 36-39.6, run again
    const A = x0 + V * 11.5; if (t < 35.5) return x0 + V * (t - 24); if (t < 36) { const u = t - 35.5; return A + V * (u - u * u); }
    const xs = A + 0.25 * V; if (t < 39.6) return xs; if (t < 40.2) { const u = t - 39.6; return xs + V * u * u / 1.2; }
    return xs + 0.3 * V + V * (t - 40.2) + (t > 41 ? 0.35 * V * (t - 41) : 0); }
  // finish: slow motion 47.1-48.2
  const tw = t < 47.1 ? t : t < 48.2 ? 47.1 + (t - 47.1) * 0.3 : 47.1 + 0.33 + (t - 48.2); const x = FIN - 9.6 + V * 1.3 * (Math.min(tw, 48.4) - 44);
  if (tw <= 48.4) return x; const d = tw - 48.4; return FIN - 9.6 + V * 1.3 * 4.4 + V * 1.3 * (d - d * d / 2.4) * (d < 1.2 ? 1 : 0) + (d >= 1.2 ? V * 1.3 * 0.6 : 0); }
function stateAt(t) {
  SAY.length = 0; ALLC.forEach(c => { c.root.visible = false; c.phoneOn = false; c.grey = 0; });
  hero.root.visible = true; const x = heroX(t); const dx = heroX(t + 0.02) - x; const run = dx > 0.0005;
  const seg = segOf(t), day = seg[3];
  if (t < D2 && day === 47 && t >= 36 && t < 39.6) { applyPose(hero, mixPose(gaitPose(t * 9, true), BENT(t), ease(prog(t, 36, 36.5)) * (1 - ease(prog(t, 39.2, 39.6))))); standAt(hero, [x, 0.02, 0.6], [1, 0, 0]); }
  else if (t >= D2 && t > 49.3) { applyPose(hero, mixPose(gaitPose(t * 9, true), breathe(VICTORY, t), ease(prog(t, 49.3, 49.8)))); standAt(hero, [x, 0.02, 0.6], [lerp(1, 0.3, prog(t, 49.5, 50)), 0, lerp(0, 1, prog(t, 49.5, 50))]); }
  else { const tw = t >= D2 && t > 47.1 && t < 48.2 ? 47.1 + (t - 47.1) * 0.3 : t; const p = gaitPose(tw * 9.5, true); if (t >= D2 && t > 47.5 && t < 48.4) { p.aL = [0.3, 2.5, 0, 0.2]; p.aR = [0.3, 2.5, 0, 0.2]; p.lean = 0.05; }
    applyPose(hero, p); standAt(hero, [x, 0.02 + 0.04 * Math.abs(Math.sin(tw * 9.5)), 0.6], [1, 0, 0]); }
  if (t < D2) { const list = CROWDS[day] || []; list.forEach(([ddx, z, kind, sign], i) => { const c = crowdC[i]; c.root.visible = true; const cx = seg[2] + ddx;
      const passed = x > cx + 0.3, near = Math.abs(x - cx) < 2.5; const fwd = [passed ? 0.6 : -0.3, 0, 1];
      let p = STAND; if (kind === 'cheer') p = CHEER(t, i); if (kind === 'clap') p = CLAPP(t, i); if (kind === 'clap0') p = near ? CLAPP(t * 0.5, i) : breathe(STAND, t); if (kind === 'phone') { p = PHONE(t); c.phoneOn = true; } if (kind === 'stand') p = { ...breathe(STAND, t), head: 0.2 };
      applyPose(c, p); standAt(c, [cx, 0.12, z], kind === 'phone' ? [-0.2, 0, 1] : fwd); if (sign && Math.abs(x - cx) < 3.5) SAY.push([c, sign, '#fff', 1]); }); }
  return { x, day, seg };
}
// ---------- 2D overlays ----------
function rain(t, a) { if (a <= 0) return; octx.save(); octx.globalAlpha = 0.38 * a; octx.strokeStyle = '#b8c8e0'; octx.lineWidth = 2; octx.beginPath(); for (let i = 0; i < 170; i++) { const x = rnd(i) * W * 1.2 - 60 + ((t * 400) % 60), y = (rnd(i + 3) * H + t * 2200) % H; octx.moveTo(x, y); octx.lineTo(x - 12, y + 46); } octx.stroke(); octx.restore(); }
function splashes(t, a) { if (a <= 0) return; for (const s of ['L', 'R']) { const h = new THREE.Vector3(); hero.legs[s].foot.getWorldPosition(h); if (h.y > 0.12) continue; const q = scrW(h.x, 0.02, h.z); octx.save(); octx.globalAlpha = 0.6 * a; octx.fillStyle = '#cfe0ff';
  for (let i = 0; i < 6; i++) { const k = (t * 6 + i * 0.3) % 1; octx.beginPath(); octx.arc(q.x + (rnd(i) - 0.5) * 40 * k, q.y - 30 * Math.sin(k * Math.PI) * rnd(i + 2), 3, 0, 7); octx.fill(); } octx.restore(); } }
function crowd2D(t, cheer) { octx.save(); for (let r = 0; r < 4; r++) for (let i = 0; i < 40; i++) { const x = FIN - 26 + i * 1.1 + (r % 2) * 0.5 + 0.2 * rnd(i + r * 31); const jump = cheer * Math.abs(Math.sin(t * 7 + i * 1.3 + r)) * 0.1;
  const q = scrW(x, 0.95 + r * 0.12 + jump, -1.4 - r * 0.6); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position)); if (q.x < -100 || q.x > W + 100) continue; const c = ['#3a4a6a', '#6a3a4a', '#4a5a3a', '#5a4a6a', '#2a3a5a'][(i + r) % 5];
  octx.fillStyle = c; octx.beginPath(); octx.ellipse(q.x, q.y + 0.14 * k, 0.2 * k, 0.16 * k, 0, Math.PI, 0); octx.fill(); octx.fillStyle = '#d8d2c8'; octx.beginPath(); octx.arc(q.x, q.y - 0.05 * k, 0.1 * k, 0, 7); octx.fill();
  if ((i + r) % 2 === 0) { octx.strokeStyle = '#d8d2c8'; octx.lineWidth = 0.045 * k; octx.beginPath(); const up = cheer > 0.5; octx.moveTo(q.x - 0.14 * k, q.y + 0.06 * k); octx.lineTo(q.x - 0.22 * k, q.y - (up ? 0.25 + jump : -0.1) * k); octx.moveTo(q.x + 0.14 * k, q.y + 0.06 * k); octx.lineTo(q.x + 0.22 * k, q.y - (up ? 0.25 + jump : -0.1) * k); octx.stroke(); } } octx.restore(); }
function tape(t) { const a = scrW(FIN, 0.85, -0.9), b = scrW(FIN, 0.85, 2.5); const hx = heroX(t); octx.save(); octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 7; octx.shadowColor = RED; octx.shadowBlur = 10; octx.beginPath();
  if (hx < FIN - 0.05) { const m = scrW(Math.min(hx + 0.2, FIN), 0.85, 0.6); octx.moveTo(a.x, a.y); octx.quadraticCurveTo(m.x, m.y, b.x, b.y); }
  else { const d = Math.min(1, (hx - FIN) / 1.5); const e1 = scrW(FIN + 0.3 * d, 0.85 - 0.5 * d, 0.3), e2 = scrW(FIN + 0.3 * d, 0.85 - 0.5 * d, 0.9); octx.moveTo(a.x, a.y); octx.lineTo(e1.x, e1.y); octx.moveTo(b.x, b.y); octx.lineTo(e2.x, e2.y); } octx.stroke(); octx.restore(); }
function confetti(t, t0) { const d = t - t0; if (d < 0) return; octx.save(); for (let i = 0; i < 130; i++) { const x = rnd(i) * W + 60 * Math.sin(d * 2 + i), y = -60 + (d * (300 + 300 * rnd(i + 2)) + rnd(i + 4) * 300) % (H + 100); octx.fillStyle = [RED, '#fff', '#ffc23a'][i % 3];
  octx.save(); octx.translate(x, y); octx.rotate(d * 5 + i); octx.fillRect(-7, -3, 14, 6); octx.restore(); } octx.restore(); }
function drawSay() { if (CLEAN) return; for (const [ch, s, col, a] of SAY) { const q = scr(ch.neck, 0, 0.2, 0); const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
  const tw = 0; octx.save(); octx.font = `900 34px ${FONT}`; const w = octx.measureText(s).width + 40; const x = clamp(q.x, w / 2 + 20, W - w / 2 - 20), y = q.y - 0.55 * k;
  octx.fillStyle = '#f4f0e6'; octx.strokeStyle = DARK; octx.lineWidth = 4; octx.beginPath(); octx.roundRect(x - w / 2, y - 34, w, 64, 6); octx.fill(); octx.stroke(); octx.beginPath(); octx.moveTo(x, y + 30); octx.lineTo(x, y + 0.3 * k); octx.stroke(); octx.restore();
  text(s, x, y, 34, 900, RED, 2, a, 'center'); } }
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : 'rgba(0,0,0,.7)')); octx.restore(); }

// ---------- render ----------
const SKY = { 1: [0xf0a070, 0.9, 1.8, 0xffd0a0, 0.0], 7: [0x88b0d8, 1.0, 2.0, 0xfff0e0, 0.0], 20: [0x7a90b0, 0.8, 1.6, 0xe0e8f0, 0.0], 33: [0x3a3a58, 0.5, 0.8, 0xa0a8d0, 0.4], 47: [0x0c1220, 0.18, 0.15, 0x8fa8ff, 1.0], 365: [0x8ab8e8, 1.0, 2.2, 0xfff4e0, 0.0] };
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < CARD) {
    const S = stateAt(t); const fin = t >= D2; const sk = SKY[fin ? 365 : S.day];
    scene.background = new THREE.Color(sk[0]); hemi.intensity = sk[1]; key.intensity = sk[2]; key.color.setHex(sk[3]); world.bM.forEach(m => m.emissiveIntensity = sk[4] * 0.8); world.lampHead.color.setHex(sk[4] > 0.3 ? 0xfff0c8 : 0x9a9a90);
    scene.fog.color.setHex(sk[0]); scene.fog.density = 0.03;
    const night = sk[4] > 0.3; world.trees.forEach(m => m.visible = !night); const lx = world.lamps.reduce((a, b) => Math.abs(b - S.x) < Math.abs(a - S.x) ? b : a); lampL.intensity = night ? 40 : 0; lampL.position.set(lx, 3.3, -0.5); lampL.target.position.set(lx, 0, 0.6);
    rim.intensity = t >= D1 ? 6 : 3; rim.position.set(S.x - 0.6, 1.4, 1.6);
    const shk = 0.06 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.35) + 0.05 * pulse(t, 48.0, 0.3); const kk = Math.floor(t * 60);
    let cp, look, fov = 42;
    if (!fin) { cp = [S.x - 2.4, 1.5, 6.4]; look = [S.x + 0.9, 0.85, -0.3]; if (S.day === 47 && t > 35.8 && t < 39.8) { cp = [S.x + 1.6, 1.0, 3.6]; look = [S.x, 0.8, 0.2]; fov = 40; } }
    else { const u = ease(prog(t, 48.6, 50)); cp = [lerp(S.x - 2.4, FIN + 0.6, u), lerp(1.5, 1.4, u), lerp(6.4, 6.8, u)]; look = [lerp(S.x + 0.9, FIN + 2.6, u), 0.95, lerp(-0.3, 0, u)]; }
    ensureSize(H); camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(cp[0] + (rnd(kk) - 0.5) * shk, cp[1] + (rnd(kk + 3) - 0.5) * shk, cp[2]); camera.lookAt(...look);
    key.position.set(look[0] - 4, 8, 5); key.target.position.set(look[0], 0, 0);
    bloom.strength = night ? 0.8 : 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    if (fin) crowd2D(t, prog(t, 48.0, 48.3) + 0.3 * (1 - prog(t, 46, 47)));
    if (night) overlay('#0a1430', 0.3 * (S.day === 47 ? 1 : 0.5));
    drawSticks(ALLC, null, t); if (fin) tape(t);
    const wet = !fin && S.day === 47 && t < 43.78 ? 1 : 0; rain(t, wet); splashes(t, wet);
    if (fin && t > 48.0) confetti(t, 48.0);
    drawSay();
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${night ? 0.7 : 0.45})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      const dShow = !fin ? (t > 41 ? Math.round(lerp(47, 365, Math.pow(prog(t, 41, 43.6), 1.5))) : S.day) : 365;
      pill(`DAY ${dShow}`, hy, true, prog(t, 0.2, 0.5), 1 + 0.12 * (pulse(t, D1, 0.3) + pulse(t, 16, 0.3) + pulse(t, 20, 0.3) + pulse(t, 24, 0.3)), 330, 56);
      const claps = fin ? (t > 48.0 ? '10,000+' : '...') : { 1: '6', 7: '3', 20: '0', 33: '0', 47: '0' }[S.day]; const cc = !fin && S.day >= 20 ? RED : '#fff';
      text('CLAPS', W / 2, hy + 110, 28, 800, 'rgba(255,255,255,.75)', 8, prog(t, 0.4, 0.7), 'center'); text(claps, W / 2, hy + 195, 100, 900, cc, 2, prog(t, 0.4, 0.7), 'center', cc === RED ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.6)');
      const caps = [[0.5, 5.8, 'DAY 1. EVERYONE CLAPS.'], [6.0, 11.9, 'NEW SHOES. BIG DREAMS.'], [12.2, 15.9, 'DAY 7. FEWER CLAPS.'], [16.1, 19.9, 'DAY 20. NOBODY LOOKS.'], [20.1, 23.9, 'DAY 33. EMPTY STREET.'],
        [24.2, 29.8, 'DAY 47. RAIN. NIGHT.'], [30.0, 35.8, 'NOBODY CLAPS ON DAY 47.'], [36.2, 38.0, 'HE WANTED TO QUIT.'], [38.2, 39.6, 'NOBODY WOULD KNOW.'], [39.8, 41.0, 'HE WOULD.'], [41.2, 43.7, 'RACE DAY.']];
      for (const [a, b, s] of caps) { const red = s === 'HE WOULD.' || s === 'RACE DAY.' || s === 'NOBODY CLAPS ON DAY 47.'; text(s, W / 2, 1420, red ? 64 : 50, 900, red ? RED : '#fff', 3, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', red ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.85)'); }
      if (fin) { bigCaption([['NOW THEY CLAP.', '#fff', 96]], 48.4, 51.6, t, 1400); bigCaption([['HE NEVER', '#fff', 92], ['NEEDED IT.', RED, 110]], 51.7, 55.85, t, 1290); } }
    const bu = prog(t, 41.0, 43.78) * (t < 43.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 1000 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    overlay('#fff', 0.7 * pulse(t, D1, 0.25) + 0.5 * pulse(t, 16, 0.15) + 0.5 * pulse(t, 20, 0.15) + 0.5 * pulse(t, 24, 0.2) + 0.8 * pulse(t, D2, 0.3) + 0.5 * pulse(t, 48.0, 0.2));
    if (t > 47.1 && t < 48.2) overlay('#000', 0.15);
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('Day 1: everyone clapped.', W / 2, 760 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    text('Day 47: nobody did.', W / 2, 845 - 20 * (1 - a1), 56, 700, '#9a9ca2', 1, prog(t, CARD + 0.4, CARD + 0.7));
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = RED; octx.fillText('RUN WHEN', 1, 0); octx.fillText('NOBODY CLAPS.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
