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
// ================= F TO A+ — four students, one exam, EGO fails, studies, retakes. 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
const HEAD_H = 300, PH = 395, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const ROOM_X = 200;
const STUD = [
  { tag: 'STUDENT #1', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.6)', grade: 'A', gT: 12.25, x0: 0, wall: 0x253446 },
  { tag: 'STUDENT #2', col: '#3ddc84', hex: 0x2fd07a, glow: 'rgba(60,220,130,0.55)', grade: 'B+', gT: 12.95, x0: 30, wall: 0x22382c },
  { tag: 'STUDENT #3', col: '#ffc23a', hex: 0xffb020, glow: 'rgba(255,190,60,0.6)', grade: 'A', gT: 13.65, x0: 60, wall: 0x3a3422 },
  { name: 'EGO', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', grade: 'F', gT: 15.0, x0: 90, wall: 0x2e2440 },
];
const EGO = STUD[3];

// ---------- poses (seated, facing +x) ----------
const LEGS = { L: [1.5, -1.5, 0.12], R: [1.5, -1.5, 0.12] };
const SEAT = { lean: 0.1, head: 0.1, ...LEGS, aL: [0.6, 0.1, 0.9, 0], aR: [0.6, 0.1, 0.9, 0] };
const WRITE = (t, s = 0, sp = 1) => ({ lean: 0.3, head: 0.45, ...LEGS, aL: [0.85, 0.14, 0.75, 0], aR: [0.8 + 0.05 * Math.sin(t * 13 * sp + s), 0.12, 1.0 + 0.16 * Math.sin(t * 19 * sp + s), 0] });
const THINK = { lean: 0.05, head: -0.12, ...LEGS, aL: [0.85, 0.14, 0.75, 0], aR: [0.35, 0.12, 2.45, 0] };
const LEAN_BACK = { lean: -0.32, head: -0.12, L: [1.0, -0.35, 0.15], R: [1.25, -0.8, 0.15], aL: [-0.25, 2.55, 2.45, 0], aR: [-0.25, 2.55, 2.45, 0] };
const PHONE = { lean: 0.2, head: 0.6, ...LEGS, aL: [0.75, 0.1, 1.55, 0], aR: [0.75, 0.1, 1.55, 0] };
const SLEEP = { lean: 1.0, head: 0.45, ...LEGS, aL: [1.35, 0.3, 1.95, 0], aR: [1.35, 0.3, 1.95, 0] };
const SAD = { lean: 0.55, head: 0.7, ...LEGS, aL: [0.35, 0.1, 0.5, 0], aR: [0.35, 0.1, 0.5, 0] };
const HEAD_HANDS = { lean: 0.55, head: 0.45, ...LEGS, aL: [0.95, 0.3, 2.25, 0], aR: [0.95, 0.3, 2.25, 0] };
const CHEER = { lean: -0.05, head: -0.25, ...LEGS, aL: [0.25, 2.55, 0, 0.2], aR: [0.25, 2.55, 0, 0.2] };
const FIST = { lean: 0.0, head: -0.15, ...LEGS, aL: [0.6, 0.1, 0.9, 0], aR: [0.3, 0.25, 2.35, 0] };
const READ_D = { lean: 0.2, head: 0.5, ...LEGS, aL: [0.8, 0.12, 1.45, 0], aR: [0.8, 0.12, 1.45, 0] };
const THROW = { lean: -0.05, head: -0.1, ...LEGS, aL: [0.6, 0.1, 0.9, 0], aR: [2.4, 0.2, 0.35, 0] };
const CLAP = (t, s = 0) => { const c = 0.35 * Math.abs(Math.sin(t * 9 + s)); return { lean: 0.05, head: -0.05, ...LEGS, aL: [1.1, 0.15 + c, 1.1, 0], aR: [1.1, 0.15 + c, 1.1, 0] }; };
const SLAP = { lean: 0.1, head: 0.0, ...LEGS, aL: [0.5, 0.45, 2.5, 0], aR: [0.5, 0.45, 2.5, 0] };

// ---------- materials / textures ----------
const deskM = std(0x8a6a48, 0.6, 0, { map: woodTex }), metalM = std(0x2a2c30, 0.45, 0.7), chairM = std(0x1e2a3a, 0.6), paperM = std(0xf4f2ea, 0.9);
const floorTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6b5440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#64503d' : '#725a45'; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32 + 31, w, 1); g.fillRect((i * 137) % w, i * 32, 1, 32); }
  for (let i = 0; i < 9000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 8 + Math.random() * 20, 1); } });
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(5, 3);
const boardTex = canvasTex(2048, 600, (g, w, h) => { g.fillStyle = '#1c3a2c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.04})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 60 + Math.random() * 160, 20 + Math.random() * 40, Math.random(), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(245,245,235,.92)'; g.font = '900 110px Inter, sans-serif'; g.fillText('FINAL EXAM', 120, 170);
  g.font = '700 64px Inter, sans-serif'; g.fillStyle = 'rgba(245,245,235,.8)';
  const eq = [['x² − 5x + 6 = 0', 900, 140], ['∫ 2x dx = x² + C', 1400, 260], ['a² + b² = c²', 160, 360], ['sin²α + cos²α = 1', 760, 420], ['E = mc²', 1600, 480], ['f(x) = 3x − 7', 220, 520], ['log₂ 8 = 3', 1250, 560]];
  for (const [s, x, y] of eq) g.fillText(s, x, y); g.strokeStyle = 'rgba(245,245,235,.6)'; g.lineWidth = 5; g.strokeRect(900, 300, 300, 0.1); });
const posterTex = canvasTex(512, 340, (g, w, h) => { g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, w, h); const cs = ['#e85d5d', '#5da8e8', '#e8c35d', '#7ad37a', '#b07ae8'];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) { if ((r === 0 && c > 0 && c < 11) || (r < 3 && c > 1 && c < 10 && r > 0)) continue; g.fillStyle = cs[(r * 3 + c) % 5]; g.fillRect(14 + c * 40, 40 + r * 48, 36, 44); }
  g.fillStyle = '#222'; g.font = '800 26px Inter, sans-serif'; g.fillText('PERIODIC TABLE', 150, 28); });
const hemi = new THREE.HemisphereLight(0xfff2e0, 0x2a2018, 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0dc, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -3, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 4, 6, 1.5); scene.add(rim);
scene.fog.density = 0;

function deskAt(g, x, z, paper = true) {
  box(0.72, 0.05, 1.0, deskM, x + 0.75, 0.74, z, g); for (const [dx, dz] of [[0.42, -0.45], [1.08, -0.45], [0.42, 0.45], [1.08, 0.45]]) box(0.04, 0.72, 0.04, metalM, x + dx, 0.36, z + dz, g);
  box(0.44, 0.05, 0.44, chairM, x - 0.02, 0.45, z, g); box(0.04, 0.48, 0.42, chairM, x - 0.24, 0.72, z, g); for (const [dx, dz] of [[-0.2, -0.19], [0.17, -0.19], [-0.2, 0.19], [0.17, 0.19]]) box(0.03, 0.44, 0.03, metalM, x + dx, 0.22, z + dz, g);
  if (paper) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), paperM); p.rotation.x = -Math.PI / 2; p.rotation.z = 0.1; p.position.set(x + 0.56, 0.768, z + 0.08); p.receiveShadow = true; g.add(p); }
}
function makeClass(S) {
  const g = new THREE.Group(); scene.add(g); S.g = g; const x0 = S.x0;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), std(0xffffff, 0.75, 0, { map: floorTex })); fl.rotation.x = -Math.PI / 2; fl.position.set(x0, 0, 1); fl.receiveShadow = true; g.add(fl);
  const wallM = std(S.wall, 0.95); const wl = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), wallM); wl.position.set(x0, 2.5, -2.0); wl.receiveShadow = true; g.add(wl);
  box(16, 0.9, 0.04, std(new THREE.Color(S.wall).multiplyScalar(0.6).getHex(), 0.9), x0, 0.45, -1.97, g);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.35), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.9 })); bd.position.set(x0 + 0.7, 1.75, -1.96); g.add(bd);
  box(4.75, 0.08, 0.08, deskM, x0 + 0.7, 1.04, -1.93, g); box(4.75, 0.06, 0.06, deskM, x0 + 0.7, 2.45, -1.94, g);
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.63), new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.9 })); ps.position.set(x0 + 3.6, 1.55, -1.96); g.add(ps);
  // window with daylight
  const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.MeshBasicMaterial({ color: 0xcfe6ff })); wn.position.set(x0 - 2.6, 1.7, -1.96); g.add(wn);
  box(1.4, 0.06, 0.06, std(0xeeeeee, 0.6), x0 - 2.6, 1.7, -1.93, g); box(0.06, 1.55, 0.06, std(0xeeeeee, 0.6), x0 - 2.6, 1.7, -1.93, g);
  // neon strip in the panel colour
  const ne = new THREE.Mesh(new THREE.BoxGeometry(16, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: S.hex })); ne.position.set(x0, 2.62, -1.94); g.add(ne); S.neon = ne;
  deskAt(g, x0, 0); deskAt(g, x0 - 2.5, -1.0); deskAt(g, x0 + 2.4, -1.0);
}
STUD.forEach(makeClass);

// ---------- EGO's room for the study montage ----------
const room = { g: new THREE.Group() }; scene.add(room.g);
{ const g = room.g, x0 = ROOM_X;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), std(0xffffff, 0.75, 0, { map: floorTex })); fl.rotation.x = -Math.PI / 2; fl.position.set(x0, 0, 1); fl.receiveShadow = true; g.add(fl);
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), std(0x232838, 0.95)); wl.position.set(x0, 2.5, -1.2); wl.receiveShadow = true; g.add(wl);
  room.sky = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95), new THREE.MeshBasicMaterial({ color: 0x0b1230 })); room.sky.position.set(x0 + 0.95, 1.75, -1.18); g.add(room.sky);
  for (const [w, h, x, y] of [[0.95, 0.05, 0.95, 2.24], [0.95, 0.05, 0.95, 1.26], [0.05, 1.0, 0.5, 1.75], [0.05, 1.0, 1.4, 1.75], [0.9, 0.03, 0.95, 1.75], [0.03, 0.95, 0.95, 1.75]]) box(w, h, 0.05, std(0xd8d8d8, 0.6), x0 + x, y, -1.15, g);
  // moon in the window
  room.moon = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), new THREE.MeshBasicMaterial({ color: 0xfff4d0 })); room.moon.position.set(x0 + 1.18, 2.02, -1.17); g.add(room.moon);
  deskAt(g, x0, 0, true);
  // desk lamp
  box(0.14, 0.03, 0.14, metalM, x0 + 1.0, 0.78, -0.32, g); box(0.025, 0.42, 0.025, metalM, x0 + 1.0, 0.99, -0.32, g);
  const sh = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xff2a3d, side: THREE.DoubleSide, emissive: 0x400008 })); sh.position.set(x0 + 0.92, 1.18, -0.32); sh.rotation.z = 0.6; g.add(sh);
  room.lamp = new THREE.PointLight(0xffc98a, 6, 4, 1.4); room.lamp.position.set(x0 + 0.85, 1.08, -0.25); room.lamp.castShadow = false; g.add(room.lamp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); bulb.position.set(x0 + 0.88, 1.1, -0.3); g.add(bulb);
  // book stack (grows)
  room.books = []; const bc = [0xc0392b, 0x2e6fb0, 0xe0a030, 0x2f8f5a, 0x7d4bb0, 0xd0d0d0, 0xb04a2e, 0x355070];
  for (let i = 0; i < 8; i++) { const b = box(0.3 - 0.02 * (i % 3), 0.055, 0.22, std(bc[i], 0.7), x0 + 1.0 + 0.02 * Math.sin(i * 3), 0.79 + i * 0.056, 0.3, g); b.rotation.y = 0.15 * Math.sin(i * 2.3); b.castShadow = true; room.books.push(b); }
  // shelf with books on the left
  box(0.9, 0.03, 0.22, deskM, x0 - 0.9, 1.55, -1.08, g); for (let i = 0; i < 9; i++) box(0.05, 0.2 + 0.06 * Math.sin(i * 7), 0.16, std(bc[i % 8], 0.7), x0 - 1.28 + i * 0.075, 1.67, -1.08, g);
  // bed edge on the far left
  box(1.0, 0.45, 1.4, std(0x3a3f52, 0.95), x0 - 1.6, 0.22, -0.4, g);
}

// ---------- characters ----------
STUD.forEach(S => { S.ch = makeChar(S === EGO); S.ch.glowCol = S.glow; S.ch.glowK = 0.4; setBulk(S.ch, 0.1); });
function seat(ch, pose, x) { applyPose(ch, pose); orient(ch, [1, 0, 0]); pelvisAt(ch, [x, 0.57 + (pose.py || 0), 0]); }
const egoWorld = t => (t >= 24 && t < D2) ? 'room' : 'class';
function placeStudents(t) {
  STUD.forEach((S, i) => { const ch = S.ch; ch.tag = null; ch.grey = 0; ch.phoneOn = false; ch.book = false; ch.root.visible = true; ch.pencil = false; S.say = null; S.zzz = 0;
    if (S === EGO) return placeEgo(t);
    const x = S.x0, s = i * 1.7; let p; ch.pencil = true;
    if (t < S.gT) { const th = (t + i * 2.3) % 6.5; p = th > 4.6 && th < 5.7 ? mixPose(WRITE(t, s), THINK, Math.sin(Math.PI * prog(th, 4.6, 5.7))) : WRITE(t, s, t > 9 ? 1.4 : 1); }
    else if (t < 23) { const d = t - S.gT; p = d < 1.4 ? mixPose(SEAT, CHEER, Math.sin(Math.PI * Math.min(1, d / 1.4)) ** 0.5) : breathe(SEAT, t); ch.pencil = false;
      if (t > 15.25 && t < 17.2) { p = mixPose(p, { ...SEAT, lean: -0.1, head: -0.2, aR: [0.6, 0.15, 2.0, 0] }, 0.7); S.say = ['HAHA', '#fff', prog(t, 15.3 + i * 0.12, 15.45 + i * 0.12) * (1 - prog(t, 17.0, 17.2))]; } }
    else if (t >= 51.6) { p = CLAP(t, s); ch.pencil = false; }
    else p = WRITE(t, s);
    seat(ch, p, x);
  });
}
function placeEgo(t) {
  const S = EGO, ch = S.ch; ch.grey = 0; ch.red = t >= 24; ch.glowCol = t >= 24 ? 'rgba(255,55,70,0.65)' : S.glow; ch.glowK = t >= D2 ? 0.7 : 0.45;
  const X = egoWorld(t) === 'room' ? ROOM_X : S.x0; let p;
  if (t < 12) {
    if (t < 4.4) { p = breathe(LEAN_BACK, t); S.say = ['TOO EASY.', '#e3c6ff', prog(t, 1.6, 1.8) * (1 - prog(t, 4.1, 4.3))]; }
    else if (t < 8.4) { p = mixPose(LEAN_BACK, PHONE, ease(prog(t, 4.4, 4.8))); ch.phoneOn = t > 4.6; }
    else { p = mixPose(PHONE, { ...SLEEP, lean: SLEEP.lean + 0.02 * Math.sin(t * 2.5) }, ease(prog(t, 8.4, 8.9))); S.zzz = prog(t, 9.0, 9.3); }
    if (t > 11.6) { const u = ease(prog(t, 11.6, 11.9)); p = mixPose(p, { ...SEAT, lean: -0.1, head: -0.1 }, u); S.zzz *= 1 - u; }
  } else if (t < 24) {
    if (t < 15.0) p = mixPose({ ...SEAT, lean: -0.1, head: -0.1 }, breathe(LEAN_BACK, t), ease(prog(t, 12.3, 12.8)));
    else { const d = t - 15.0; p = d < 0.3 ? mixPose(LEAN_BACK, { ...SEAT, lean: -0.2, head: -0.3, aL: [0.9, 0.4, 0.3, 0], aR: [0.9, 0.4, 0.3, 0] }, ease(d / 0.3))
      : d < 1.4 ? { ...SEAT, lean: -0.2, head: -0.3, aL: [0.9, 0.4, 0.3, 0], aR: [0.9, 0.4, 0.3, 0] } : mixPose({ ...SEAT, lean: -0.2, head: -0.3, aL: [0.9, 0.4, 0.3, 0], aR: [0.9, 0.4, 0.3, 0] }, t < 21.4 ? HEAD_HANDS : SAD, ease(prog(d, 1.4, 1.9)));
      if (t > 21.4) p = mixPose(HEAD_HANDS, SAD, ease(prog(t, 21.4, 21.9)));
      ch.grey = t < 22.6 ? clamp((d - 0.5) / 0.5) : 1 - prog(t, 22.6, 23.6);
      if (t > 16.8 && t < 21.3) S.say = ['UNFAIR TEST!', '#cfd2d8', prog(t, 16.8, 17.0) * (1 - prog(t, 21.1, 21.3))]; }
  } else if (t < D2) { // ---- study montage ----
    ch.pencil = true;
    if (t < 25.2) { p = PHONE; ch.phoneOn = t < 24.75; ch.pencil = false; if (t > 24.6) p = mixPose(PHONE, THROW, Math.sin(Math.PI * prog(t, 24.6, 25.2))); }
    else if (t < 28.5) { p = WRITE(t, 0, 0.7); if (t > 26.6 && t < 27.7) { p = mixPose(p, HEAD_HANDS, Math.sin(Math.PI * prog(t, 26.6, 27.7)) ** 0.5); ch.pencil = false; } }
    else if (t < 31.0) { p = breathe(READ_D, t, 0.5); ch.book = true; ch.pencil = false; }
    else if (t < 36.0) { p = WRITE(t, 0, 1.8); for (const tc of [32.2, 33.4, 34.6]) { const u = prog(t, tc - 0.25, tc + 0.25); if (u > 0 && u < 1) { p = mixPose(p, THROW, Math.sin(Math.PI * u)); ch.pencil = false; } } }
    else if (t < 41.0) {
      if (t < 37.2) p = { ...WRITE(t, 0, 0.6), head: 0.6 + 0.15 * Math.sin(t * 3) };
      else if (t < 38.6) { p = mixPose(WRITE(t, 0, 0.6), SLEEP, ease(prog(t, 37.2, 37.6))); S.zzz = prog(t, 37.5, 37.7); ch.pencil = false; }
      else if (t < 39.4) { p = mixPose({ ...SEAT, lean: -0.15, head: -0.25, aL: [0.9, 0.5, 0.4, 0], aR: [0.9, 0.5, 0.4, 0] }, SLAP, ease(prog(t, 38.8, 39.0)) * (1 - ease(prog(t, 39.2, 39.4)))); ch.pencil = false; }
      else p = WRITE(t, 0, 1.2);
    } else { // stands up: retest day
      const u = ease(prog(t, 41.2, 41.8)); ch.pencil = false;
      const st = { ...STAND, lean: 0.02, head: -0.2, aL: [0.05, 0.12, 0.15, 0], aR: [0.3, 0.25, 2.35, 0] };
      p = mixPose(WRITE(t), st, u); applyPose(ch, p); orient(ch, [1, 0, Math.sin(u) * 0.0]); pelvisAt(ch, [X + 0.2 * u, lerp(0.57, 0.49, u), 0.25 * u]); return; }
  } else if (t < 51.6) { // ---- retest ----
    ch.pencil = true; p = WRITE(t, 0, 2.0); p.lean = 0.22; p.head = 0.35;
    if (t > 48.6) { const u = ease(prog(t, 48.6, 49.1)); p = mixPose(p, { ...SEAT, lean: -0.05, head: -0.1, aL: [0.8, 0.14, 0.75, 0], aR: [0.8, 0.14, 0.75, 0] }, u); ch.pencil = u < 0.5; }
  } else { p = mixPose(SEAT, FIST, 0.5 + 0.5 * Math.sin(Math.min(1, (t - 51.6) / 0.4) * Math.PI / 2)); if (t > 52.6) p = mixPose(FIST, CHEER, ease(prog(t, 52.6, 53.0))); }
  seat(ch, p, X);
}

// ---------- 2D props ----------
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.3, q.w.distanceTo(camera.position)));
function drawPencil(ch) { if (!ch.pencil || !ch.root.visible) return; const h = scr(ch.arms.R.hand), e = scr(ch.arms.R.el); const k = kAt(h);
  const dx = h.x - e.x, dy = h.y - e.y, L = Math.hypot(dx, dy) || 1; const ux = dx / L, uy = dy / L; const a = [h.x - uy * 0.06 * k, h.y + ux * 0.06 * k - 0.04 * k], b = [h.x + uy * 0.05 * k + ux * 0.05 * k, h.y + 0.06 * k];
  octx.save(); octx.lineCap = 'round'; octx.strokeStyle = DARK; octx.lineWidth = 0.035 * k; octx.beginPath(); octx.moveTo(...a); octx.lineTo(...b); octx.stroke();
  octx.strokeStyle = '#f4c430'; octx.lineWidth = 0.018 * k; octx.beginPath(); octx.moveTo(...a); octx.lineTo(...b); octx.stroke(); octx.restore(); }
function drawSay(S) { if (!S.say || S.say[2] <= 0 || CLEAN || !S.ch.root.visible) return; const q = scr(S.ch.neck, 0, 0.2, 0);
  text(S.say[0], q.x + 0.3 * kAt(q), q.y - 0.12 * kAt(q), HH > 1000 ? 46 : 28, 900, S.say[1], 3, S.say[2], 'left', 'rgba(0,0,0,.9)'); }
function drawZzz(S, t) { if (S.zzz <= 0 || !S.ch.root.visible) return; const q = scr(S.ch.neck, 0, 0.25, 0); const k = kAt(q);
  for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; text('Z', q.x + (0.1 + 0.25 * ph) * k, q.y - (0.1 + 0.4 * ph) * k, (0.08 + 0.08 * ph) * k, 900, '#fff', 0, S.zzz * Math.sin(ph * Math.PI), 'center', 'rgba(0,0,0,.8)'); } }
function wallClock(x, y, z, r, hours) { const c = scrW(x, y, z), k = kAt(c), R = r * k; octx.save(); octx.translate(c.x, c.y);
  octx.fillStyle = '#f4f2ea'; octx.strokeStyle = DARK; octx.lineWidth = Math.max(3, R * 0.12); octx.beginPath(); octx.arc(0, 0, R, 0, 7); octx.fill(); octx.stroke();
  octx.fillStyle = DARK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; octx.beginPath(); octx.arc(Math.sin(a) * R * 0.8, -Math.cos(a) * R * 0.8, R * 0.05, 0, 7); octx.fill(); }
  octx.lineCap = 'round'; const ah = hours / 12 * Math.PI * 2, am = (hours % 1) * Math.PI * 2;
  octx.lineWidth = R * 0.1; octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(Math.sin(ah) * R * 0.5, -Math.cos(ah) * R * 0.5); octx.stroke();
  octx.lineWidth = R * 0.06; octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(Math.sin(am) * R * 0.75, -Math.cos(am) * R * 0.75); octx.stroke();
  octx.fillStyle = RED; octx.beginPath(); octx.arc(0, 0, R * 0.07, 0, 7); octx.fill(); octx.restore(); }
// practice tests pinned on the wall: F, D, C, B, A-
const NOTES = [['F', 28.9, RED], ['D', 30.4, '#ff7a3d'], ['C', 32.6, '#ffb020'], ['B', 34.6, '#9ad34a'], ['A−', 40.0, '#3ddc84']];
function drawNotes(t) { NOTES.forEach(([g, t0, col], i) => { const a = prog(t, t0, t0 + 0.12); if (a <= 0) return; const c = scrW(ROOM_X - 0.42 + i * 0.165, 2.12 - 0.03 * (i % 2), -1.15), k = kAt(c); const s = lerp(1.6, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(c.x, c.y); octx.rotate(0.08 * Math.sin(i * 2.7)); octx.scale(s, s); octx.globalAlpha = a; const w = 0.13 * k, h = 0.17 * k;
  octx.fillStyle = '#f4f2ea'; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.fillRect(-w / 2, -h / 2, w, h); octx.strokeRect(-w / 2, -h / 2, w, h);
  octx.fillStyle = 'rgba(40,40,60,.35)'; for (let j = 0; j < 4; j++) octx.fillRect(-w * 0.38, -h * 0.3 + j * h * 0.11, w * (0.5 + 0.2 * rnd(i * 5 + j)), 2);
  octx.font = `900 ${Math.round(h * 0.42)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col; octx.fillText(g, w * 0.12, h * 0.22);
  octx.strokeStyle = col; octx.lineWidth = 3; octx.beginPath(); octx.arc(w * 0.12, h * 0.22, h * 0.26, 0, 7); octx.stroke();
  octx.fillStyle = RED; octx.beginPath(); octx.arc(0, -h / 2 + 4, 6, 0, 7); octx.fill(); octx.restore(); }); }
function drawCalendar(t, day) { const c = scrW(ROOM_X + 0.35, 1.62, -1.15), k = kAt(c); const w = 0.17 * k, h = 0.2 * k; octx.save(); octx.translate(c.x, c.y); octx.rotate(-0.04);
  octx.fillStyle = '#f4f2ea'; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.fillRect(-w / 2, -h / 2, w, h); octx.strokeRect(-w / 2, -h / 2, w, h); octx.fillStyle = RED; octx.fillRect(-w / 2, -h / 2, w, h * 0.25);
  octx.font = `900 ${Math.round(h * 0.18)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#fff'; octx.fillText('DAY', 0, -h * 0.37);
  octx.fillStyle = DARK; octx.font = `900 ${Math.round(h * (day > 99 ? 0.36 : 0.45))}px ${FONT}`; octx.fillText(String(day), 0, h * 0.13); octx.restore(); }
function paperBalls(t) { const n = Math.floor(11 * prog(t, 30.5, 41)) + (t > 32.5 ? 1 : 0) + (t > 33.7 ? 1 : 0) + (t > 34.9 ? 1 : 0); octx.save();
  for (let i = 0; i < n; i++) { const c = scrW(ROOM_X - 0.35 + 1.3 * rnd(i + 11), 0.05, 0.25 + 0.9 * rnd(i + 12)), k = kAt(c), r = 0.045 * k; octx.fillStyle = '#ecebe4'; octx.strokeStyle = DARK; octx.lineWidth = 3;
    octx.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * Math.PI * 2, rr = r * (0.8 + 0.3 * rnd(i * 9 + j)); octx.lineTo(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr); } octx.closePath(); octx.fill(); octx.stroke(); }
  // balls in flight
  for (const tc of [32.2, 33.4, 34.6]) { const u = prog(t, tc, tc + 0.5); if (u <= 0 || u >= 1) continue; const c = scrW(ROOM_X + 0.2 - 0.9 * u, 1.3 + 0.6 * u - 1.6 * u * u, 0.2 + 0.4 * u), k = kAt(c);
    octx.fillStyle = '#ecebe4'; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.beginPath(); octx.arc(c.x, c.y, 0.045 * k, 0, 7); octx.fill(); octx.stroke(); }
  // phone thrown away
  const u = prog(t, 24.75, 25.3); if (u > 0 && u < 1) { const c = scrW(ROOM_X + 0.2 - 1.6 * u, 1.0 + 0.8 * u - 1.2 * u * u, 0.3), k = kAt(c); octx.translate(c.x, c.y); octx.rotate(u * 8); octx.fillStyle = DARK; octx.fillRect(-0.04 * k, -0.07 * k, 0.08 * k, 0.14 * k); octx.fillStyle = '#5aa0ff'; octx.fillRect(-0.03 * k, -0.06 * k, 0.06 * k, 0.12 * k); }
  octx.restore(); }

// ---------- views ----------
function setWorld(g) { STUD.forEach(S => S.g.visible = S.g === g); room.g.visible = room.g === g;
  STUD.forEach(S => { const inRoom = S === EGO && egoWorld(curT) === 'room'; S.ch.root.visible = inRoom ? g === room.g : g === S.g; }); }
let curT = 0;
function shot(g, cam, offY, hh, bloomK = 0.45) {
  setWorld(g); ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  camera.position.set(...cam.cp); camera.lookAt(...cam.look);
  key.target.position.set(cam.look[0], 0, 0); key.position.set(cam.look[0] - 4, 6, 3);
  bloom.strength = bloomK; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh); HH = hh; OFFY = offY;
}
function panelCam(S, t, i) { const shk = 0.03 * pulse(t, S.gT, 0.3) * (S === EGO ? 3 : 1) + 0.02 * pulse(t, D1, 0.3); const kk = Math.floor(t * 60);
  const x = S.x0 + 0.35; return { cp: [x + (rnd(kk + i) - 0.5) * shk, 0.95 + (rnd(kk + i + 7) - 0.5) * shk, 2.45], look: [x, 0.86, 0], fov: 28 }; }
function renderPanel(i, t, offY, hh) {
  const S = STUD[i]; hemi.intensity = 0.55; key.intensity = 1.5; rim.color.setHex(S === EGO && t > 24 ? 0xff2a3d : S.hex); rim.intensity = 5; rim.position.set(S.x0 - 0.5, 1.4, 1.0);
  scene.background = new THREE.Color(S.wall); S.neon.material.color.setHex(S === EGO && t > 24 ? 0xff2a3d : S.hex);
  shot(S.g, panelCam(S, t, i), offY, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip();
  drawSticks([S.ch], null, t); drawPencil(S.ch); drawSay(S); drawZzz(S, t);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function renderRoom(t) {
  hemi.intensity = 0.28; key.intensity = 0.25; rim.color.setHex(0xff2a3d); rim.intensity = 5; rim.position.set(ROOM_X - 0.6, 1.5, 1.2);
  // window: night, then time-lapse day/night, then sunrise
  const tl = prog(t, 32, 36) > 0 && t < 36 ? 0.5 - 0.5 * Math.cos((t - 32) * Math.PI * 2 / 1.0) : 0; const dawn = prog(t, 41.2, 43.0);
  const sky = new THREE.Color(0x0b1230).lerp(new THREE.Color(0x8fc0ff), tl).lerp(new THREE.Color(0xff9a5a), dawn); room.sky.material.color.copy(sky); room.moon.visible = tl < 0.5 && dawn < 0.5;
  key.intensity = 0.25 + 1.2 * tl + 0.9 * dawn; room.lamp.intensity = t > 41.2 ? 6 * (1 - dawn) : 6;
  room.books.forEach((b, i) => b.visible = i < 1 + Math.floor(7 * prog(t, 24.5, 40)));
  scene.background = new THREE.Color(0x10131c);
  const shk = 0.05 * pulse(t, 38.6, 0.25); const kk = Math.floor(t * 60); const z = lerp(3.7, 3.3, prog(t, 24, 43.7));
  shot(room.g, { cp: [ROOM_X + 0.45 + (rnd(kk) - 0.5) * shk, 1.25, z], look: [ROOM_X + 0.45, 1.15, 0], fov: 48 }, 0, H, 0.55);
  key.position.set(ROOM_X + 1.2, 2.2, -3); key.target.position.set(ROOM_X, 0.5, 0);
  octx.save(); HH = H; OFFY = 0;
  // clock: 11 PM -> fast spin -> 3 AM -> 7 AM
  const hrs = t < 32 ? lerp(11, 13.2, prog(t, 24, 32)) : t < 36 ? 13.2 + 24 * 4 * prog(t, 32, 36) : t < 41 ? lerp(15, 15.2, prog(t, 36, 41)) : lerp(15.2, 19, prog(t, 41, 43));
  wallClock(ROOM_X - 0.3, 2.28, -1.15, 0.13, hrs);
  drawNotes(t); drawCalendar(t, dayAt(t)); paperBalls(t);
  drawSticks([EGO.ch], null, t); drawPencil(EGO.ch); drawSay(EGO); drawZzz(EGO, t);
  if (tl > 0) overlay('#fff', 0.04 * tl);
  const v = octx.createRadialGradient(W / 2, H * 0.55, H * 0.2, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  octx.restore();
}
const dayAt = t => t < 25.5 ? 1 : t < 28.5 ? 3 : t < 31 ? 9 : t < 36 ? Math.round(lerp(14, 80, prog(t, 31.5, 36))) : t < 41 ? Math.round(lerp(81, 119, prog(t, 36, 41))) : 120;
function renderRetest(t) {
  const S = EGO; hemi.intensity = 0.55; key.intensity = 1.5; rim.color.setHex(0xff2a3d); rim.intensity = 9; rim.position.set(S.x0 - 0.6, 1.5, 1.2);
  scene.background = new THREE.Color(S.wall); S.neon.material.color.setHex(0xff2a3d);
  const shk = 0.06 * pulse(t, D2, 0.35) + 0.05 * pulse(t, 50.55, 0.3); const kk = Math.floor(t * 60); const z = lerp(3.0, 2.6, ease(prog(t, 44, 49)));
  shot(S.g, { cp: [S.x0 + 0.4 + (rnd(kk) - 0.5) * shk, 1.25 + (rnd(kk + 3) - 0.5) * shk, z + 0.6], look: [S.x0 + 0.4, 1.1, 0], fov: 46 }, 0, H, 0.7);
  octx.save(); HH = H; OFFY = 0;
  drawSticks([S.ch], null, t); drawPencil(S.ch);
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.85 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.5; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
  octx.restore();
}
// big exam paper with the grade circled
function examPaper(t, t0, grade, name) {
  const a = prog(t, t0, t0 + 0.35); if (a <= 0) return; const out = prog(t, t0 + 1.35, t0 + 1.6); const y = lerp(H + 600, 900, easeOut(a)) - 1400 * ease(out);
  overlay('#000', 0.55 * a * (1 - out));
  octx.save(); octx.translate(W / 2, y); octx.rotate(-0.05 + 0.03 * (1 - a)); const w = 640, h = 860;
  octx.shadowColor = 'rgba(0,0,0,.7)'; octx.shadowBlur = 50; octx.fillStyle = '#f6f4ec'; octx.fillRect(-w / 2, -h / 2, w, h); octx.shadowBlur = 0; octx.strokeStyle = DARK; octx.lineWidth = 8; octx.strokeRect(-w / 2, -h / 2, w, h);
  octx.fillStyle = DARK; octx.font = `900 50px ${FONT}`; octx.textAlign = 'left'; octx.textBaseline = 'alphabetic'; octx.fillText('FINAL EXAM', -w / 2 + 50, -h / 2 + 95);
  octx.font = `700 34px ${FONT}`; octx.fillText('NAME:', -w / 2 + 50, -h / 2 + 160); octx.font = `900 40px ${FONT}`; octx.fillStyle = '#2a4ad0'; octx.fillText(name, -w / 2 + 170, -h / 2 + 162);
  octx.strokeStyle = 'rgba(40,40,60,.25)'; octx.lineWidth = 3; for (let j = 0; j < 11; j++) { octx.beginPath(); octx.moveTo(-w / 2 + 50, -h / 2 + 230 + j * 52); octx.lineTo(w / 2 - 50, -h / 2 + 230 + j * 52); octx.stroke(); }
  octx.strokeStyle = 'rgba(42,74,208,.75)'; octx.lineWidth = 4; for (let j = 0; j < 10; j++) { octx.beginPath(); let x = -w / 2 + 60; octx.moveTo(x, -h / 2 + 222 + j * 52); const L = 280 + 200 * rnd(j + 50); while (x < -w / 2 + 60 + L) { x += 14; octx.lineTo(x, -h / 2 + 222 + j * 52 - 8 * Math.abs(Math.sin(x * 0.3 + j))); } octx.stroke();
    octx.strokeStyle = 'rgba(30,170,90,.9)'; octx.lineWidth = 6; const cx = w / 2 - 80, cy = -h / 2 + 212 + j * 52; octx.beginPath(); octx.moveTo(cx - 14, cy); octx.lineTo(cx - 4, cy + 10); octx.lineTo(cx + 16, cy - 14); octx.stroke(); octx.strokeStyle = 'rgba(42,74,208,.75)'; octx.lineWidth = 4; }
  const sa = prog(t, t0 + 0.5, t0 + 0.62); if (sa > 0) { const s = lerp(2.2, 1, easeOut(prog(t, t0 + 0.5, t0 + 0.72))); octx.save(); octx.translate(w / 2 - 150, -h / 2 + 120); octx.rotate(-0.15); octx.scale(s, s); octx.globalAlpha = sa;
    octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30 + 30 * pulse(t, t0 + 0.5, 0.5); octx.strokeStyle = RED; octx.lineWidth = 12; octx.beginPath(); octx.ellipse(0, 0, 130, 100, 0, 0, 7); octx.stroke();
    octx.fillStyle = RED; octx.font = `900 150px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(grade, 0, 8); octx.restore(); }
  octx.restore(); overlay('#fff', 0.5 * pulse(t, t0 + 0.5, 0.15));
}

// ---------- panel frame + text ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, t, appear, fin) {
  const S = STUD[i], y0 = panelY(i); const isE = S === EGO; const out = isE && t >= 15.5 && t < 24; const gq = out ? clamp((t - 15.5) / 0.5) : 0; const red = isE && fin;
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = red ? RED : out ? mixHex(S.col, '#6b6e75', gq) : S.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; octx.shadowColor = col; octx.shadowBlur = out ? 0 : 18 + 20 * pulse(t, S.gT, 0.5) + (red ? 20 : 0);
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  if (S.name) { text(S.name, 44, y0 + 62, 64, 900, col, 3, 1, 'left', out ? null : col); text(red ? '120 days later.' : 'Didn\'t study.', 46, y0 + 112, 26, 600, 'rgba(255,255,255,.75)', 1, 1, 'left'); }
  else text(S.tag, 44, y0 + 52, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'left');
  octx.restore();
  // grade box
  const g = fin ? (isE ? 'A+' : S.grade) : S.grade; const shown = fin || t >= S.gT; const gx = W - PADR - 70, gy = y0 + PH / 2 + 10;
  octx.save(); octx.globalAlpha = appear; text('GRADE', gx, y0 + 50, 24, 800, 'rgba(255,255,255,.8)', 6, 1, 'center');
  octx.translate(gx, gy); const s = shown ? lerp(2.0, 1, easeOut(prog(t, fin ? 51.6 : S.gT, (fin ? 51.6 : S.gT) + 0.22))) : 1; octx.scale(s, s);
  const gc = (g === 'F' || g === 'A+') ? RED : '#fff';
  octx.fillStyle = 'rgba(6,6,8,.82)'; octx.strokeStyle = shown ? (gc === RED ? RED : col) : 'rgba(255,255,255,.35)'; octx.lineWidth = 4; if (shown) { octx.shadowColor = gc === RED ? RED : col; octx.shadowBlur = 25; }
  octx.beginPath(); octx.roundRect(-85, -85, 170, 170, 22); octx.fill(); octx.stroke(); octx.shadowBlur = 0; octx.restore();
  if (shown) text(g, gx, gy + 4, g.length > 1 ? 96 : 120, 900, gc, 0, appear, 'center', gc === RED ? 'rgba(255,42,61,.9)' : col);
  else text('?', gx, gy + 4, 100, 900, 'rgba(255,255,255,.4)', 0, appear * (0.6 + 0.4 * Math.sin(t * 6)), 'center');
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
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function header(t, caps, pillTxt, pillCol, pillW) {
  const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0a10'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
  if (CLEAN) return; pill(pillTxt, 180, pillCol, 1, 1 + 0.12 * pulse(t, D1, 0.35), pillW, 52);
  for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
}

window.renderFrame = function (t) {
  curT = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  placeStudents(t);
  const panels = t < 24 || (t >= 51.6 && t < CARD); const fin = t >= 51.6;
  if (panels) {
    STUD.forEach((S, i) => { const ap = fin ? easeOut(prog(t, 51.6 + i * 0.08, 51.9 + i * 0.08)) : easeOut(prog(t, i * 0.1, 0.4 + i * 0.1)); if (ap <= 0) return;
      const dim = !fin && S !== EGO ? prog(t, 22.8, 23.6) : 0; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, t, panelY(i), PH); octx.restore(); if (dim > 0) overlay('#000', dim * 0.92, panelY(i), PH); });
    STUD.forEach((S, i) => { const ap = fin ? prog(t, 51.7 + i * 0.08, 52.0 + i * 0.08) : prog(t, 0.2 + i * 0.1, 0.55 + i * 0.1); if (ap > 0 && !CLEAN) panelFrame(i, t, ap * (!fin && S !== EGO ? 1 - prog(t, 22.8, 23.6) * 0.8 : 1), fin); });
    overlay(RED, 0.45 * pulse(t, 15.0, 0.2), panelY(3), PH); STUD.forEach((S, i) => { if (S !== EGO) overlay('#fff', 0.35 * pulse(t, S.gT, 0.15), panelY(i), PH); });
    if (fin) overlay(RED, 0.3 * pulse(t, 51.6, 0.3), panelY(3), PH);
    if (!fin) { const left = 3600 * (1 - prog(t, 0, 11.8)); const pt = t < 11.8 ? `TIME LEFT ${mmss(left)}` : t < 12 ? "TIME'S UP" : 'RESULTS';
      header(t, [[0.4, 5.8, 'FINAL EXAM. 4 STUDENTS.', '#fff'], [6.0, 11.6, "ONE OF THEM DIDN'T STUDY.", '#d3a6ff'], [12.1, 14.9, 'RESULTS ARE IN.', '#fff'],
        [15.1, 18.6, 'EGO GOT AN F.', RED], [18.8, 21.8, 'HE BLAMED THE TEST.', '#cfd2d8'], [22.0, 23.9, 'THEN HE WENT HOME.', '#fff']], pt, t < 11.8 && left < 600 ? RED : t >= 12 ? '#fff' : null, t < 12 ? 470 : 330); }
    else header(t, [[51.8, 55.8, 'SAME TEST. NEW HIM.', RED]], 'RETEST', true, 330);
    if (!TT && !CLEAN) text('DISCIPLINE > MOTIVATION', W / 2, 1900, 22, 800, 'rgba(255,255,255,.28)', 8, 1, 'center');
    overlay('#fff', 0.3 * pulse(t, D1, 0.25));
  } else if (t < D2) {
    renderRoom(t);
    if (!CLEAN) { const hy = TT ? 230 : 190, d = dayAt(t);
      pill(`DAY ${d}`, hy, true, prog(t, 24.1, 24.3), 1 + 0.12 * pulse(t, 24.1, 0.3), 330, 56);
      const subs = [[24.3, 25.4, 'PHONE: GONE.'], [25.6, 28.4, 'HE UNDERSTOOD NOTHING.'], [28.6, 30.9, 'SO HE READ IT AGAIN.'], [31.2, 35.9, 'EVERY. SINGLE. NIGHT.'], [36.2, 38.5, '3 AM.'], [38.7, 40.9, 'TIRED? KEEP GOING.'], [41.2, 43.7, 'RETEST DAY.']];
      for (const [a, b, s] of subs) text(s, W / 2, hy + 100, 34, 800, s === 'RETEST DAY.' ? RED : 'rgba(255,255,255,.92)', 5, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', s === 'RETEST DAY.' ? 'rgba(255,42,61,.8)' : null);
      bigCaption([['NO EXCUSES.', '#fff', 92]], 31.3, 33.0, t, 760);
    }
    const bu = prog(t, 41.0, 43.78) * (t < 43.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 1000 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    overlay('#fff', 0.7 * pulse(t, 24, 0.25) + 0.6 * pulse(t, 38.6, 0.12)); overlay('#000', 0.4 * (t > 37.2 && t < 38.6 ? prog(t, 37.2, 37.8) : 0));
  } else if (t < CARD) {
    renderRetest(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('RETEST', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 330, 56);
      text('SAME ROOM. SAME TEST.', W / 2, hy + 100, 34, 800, 'rgba(255,255,255,.9)', 5, prog(t, D2 + 0.4, D2 + 0.7) * (1 - prog(t, 49.8, 50.0)));
      bigCaption([['NO PHONE.', '#fff', 92]], 45.2, 46.6, t, 620); bigCaption([['NO SLEEP.', '#fff', 92]], 46.7, 48.1, t, 620); bigCaption([['JUST WORK.', RED, 100]], 48.2, 49.9, t, 620);
      examPaper(t, 50.0, 'A+', 'EGO'); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('Day 1: F.', W / 2, 760 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    text('Day 121: A+.', W / 2, 845 - 20 * (1 - a1), 60, 700, '#9a9ca2', 1, prog(t, CARD + 0.4, CARD + 0.7));
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = RED; octx.fillText('STUDY IN', 1, 0); octx.fillText('SILENCE.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
