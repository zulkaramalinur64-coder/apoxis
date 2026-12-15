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
// ================= THE ROPE — laughed at on day 1, rings the bell on day 365, 60 s =================
const D1 = 12, D2 = 44, CARD = 56, LOW = 36;
const TOPH = 5.4;   // feet height when the hands reach the top of the rope
// ---------- poses ----------
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
const TOPP = { lean: 0, head: 0.05, L: [0.5, -1.0, 0.06], R: [0.38, -1.15, 0.06], aL: [0, 1.15, 0, 2.05], aR: [0, 1.15, 0, 2.05] };
const POINT = { lean: -0.1, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.45, 0.3, 1.55, 0], aR: [1.45, 0.12, 0.05, 0] };
const BELLY = { lean: 0.28, head: 0.25, L: [0.12, -0.2, 0.08], R: [0.12, -0.2, 0.08], aL: [0.5, 0.3, 1.55, 0], aR: [0.5, 0.3, 1.55, 0] };
const LAUGHB = { lean: -0.2, head: -0.35, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.5, 1.4, 0], aR: [0.3, 0.5, 1.4, 0] };
const CROSS = { lean: -0.03, head: 0, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.95, 0.42, 1.95, 0], aR: [0.95, 0.42, 1.95, 0] };
const STARE = { lean: 0, head: 0.04, L: [0, 0, 0.07], R: [0, 0, 0.07], aL: [0.04, 0.12, 0.12, 0], aR: [0.04, 0.12, 0.12, 0] };
const SHAME = { lean: 0.12, head: 0.45, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.05, 0.1, 0], aR: [0.05, 0.05, 0.1, 0] };
const CLA = { lean: 0.04, head: -0.25, L: [1.1, -1.7, 0.05], R: [0.45, -0.75, 0.05], aL: [0.12, 3.2, 0.25, 0], aR: [0.35, 2.75, 1.25, 0] };
const CLB = { lean: 0.04, head: -0.25, L: [0.45, -0.75, 0.05], R: [1.1, -1.7, 0.05], aL: [0.35, 2.75, 1.25, 0], aR: [0.12, 3.2, 0.25, 0] };
const LOOKUP = { ...STAND, head: -0.55, lean: -0.08 };
const SITMAT = { ...SIT, lean: -0.2, head: 0.35, L: [1.4, -0.3, 0.2], R: [1.3, -0.5, 0.25], aL: [-0.5, 0.3, 0.3, 0], aR: [-0.5, 0.3, 0.3, 0] };
const RING = { lean: 0.04, head: -0.4, L: [1.1, -1.7, 0.05], R: [0.45, -0.75, 0.05], aL: [0.12, 3.2, 0.25, 0], aR: [0.2, 2.1, 0.2, 0] };
const SHOTS = [
  { t0: D1, t1: 14.7, day: 2, h0: 0.2, h1: 1.3, modes: ['laugh', 'point', 'laugh', 'belly', 'point'], bub: ['AGAIN?', null, 'LOL', null, null], cam: 'wide' },
  { t0: 14.7, t1: 17.4, day: 14, h0: 0.6, h1: 1.9, modes: ['laugh', 'stare', null, 'point', 'cross'], bub: [null, null, null, 'STILL?', null], cam: 'side' },
  { t0: 17.4, t1: 20.1, day: 40, h0: 1.2, h1: 2.5, modes: [null, 'cross', null, 'stare', 'cross'], bub: [], cam: 'below' },
  { t0: 20.1, t1: 22.8, day: 80, h0: 1.8, h1: 3.1, modes: ['stare', null, 'stare', null, 'cross'], bub: [], cam: 'wide' },
  { t0: 22.8, t1: 25.5, day: 130, h0: 2.4, h1: 3.6, modes: ['stare', null, null, 'stare', null], bub: [], cam: 'above' },
  { t0: 25.5, t1: 28.2, day: 180, h0: 2.9, h1: 4.1, modes: ['walk', null, null, null, null], bub: [], cam: 'wide' },
  { t0: 28.2, t1: 30.9, day: 230, h0: 3.3, h1: 4.5, modes: [null, null, null, null, null], bub: [], cam: 'side' },
  { t0: 30.9, t1: 33.6, day: 280, h0: 3.7, h1: 4.8, modes: [null, null, null, null, null], bub: [], cam: 'below' },
  { t0: 33.6, t1: LOW, day: 320, h0: 4.0, h1: 5.0, modes: [null, null, null, null, null], bub: [], cam: 'above' },
];
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1);
function dayAt(t) { if (t < D1) return 1; if (t < LOW) return shotAt(t).day; if (t < D2) return 364; return 365; }
const showH = h => h / TOPH * 6.0;

// ---------- school gym hall ----------
const sbox = (w, h, d, m, x = 0, y = 0, z = 0) => box(w, h, d, m, x, y, z, scene);
const plankTex = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { const v = 150 + rnd(i) * 40; g.fillStyle = `rgb(${v},${v * 0.72},${v * 0.45})`; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32, w, 2);
  for (let k = 0; k < 3; k++) g.fillRect(rnd(i * 7 + k) * w, i * 32, 2, 32); } for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(60,30,10,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 6, 1); } });
plankTex.wrapS = plankTex.wrapT = THREE.RepeatWrapping; plankTex.repeat.set(6, 6);
const hemi = new THREE.HemisphereLight(0xdfe6ff, 0x3a2a1c, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0dc, 1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.position.set(-4, 10, 6); scene.add(key, key.target);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 10, bottom: -4 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), std(0xffffff, 0.45, 0, { map: plankTex })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const lineM = std(0xd8d8d8, 0.6); sbox(12, 0.005, 0.05, lineM, 0, 0.004, 1.6); sbox(0.05, 0.005, 6, lineM, 3.2, 0.004, -0.5);
const wallM = std(0x4e5668, 0.9), wallLow = std(0x3a404e, 0.9);
sbox(16, 9, 0.2, wallM, 0, 4.5, -3.6); sbox(16, 1.6, 0.22, wallLow, 0, 0.8, -3.55); sbox(0.2, 9, 16, wallM, -6.5, 4.5, 0); sbox(0.2, 9, 16, wallM, 6.5, 4.5, 0);
const ceil = sbox(16, 0.2, 16, std(0x23262e, 0.9), 0, 8.6, 0);
const winM = std(0x283448, 0.5, 0, { emissive: 0xcfe2ff, emissiveIntensity: 1.2 }); const WINS = [];
for (let i = 0; i < 5; i++) { const w = sbox(1.6, 1.4, 0.05, winM, -4.6 + i * 2.3, 6.4, -3.48); WINS.push(w); for (const dx of [-0.4, 0.4]) sbox(0.06, 1.4, 0.07, std(0x15171c, 0.6), -4.6 + i * 2.3 + dx, 6.4, -3.46); sbox(1.6, 0.06, 0.07, std(0x15171c, 0.6), -4.6 + i * 2.3, 6.4, -3.46); }
// wall bars
const woodM = std(0xb08050, 0.6); for (let k = 0; k < 4; k++) { const x = -4.4 + k * 0.9; sbox(0.06, 3.4, 0.06, woodM, x - 0.38, 1.7, -3.35); sbox(0.06, 3.4, 0.06, woodM, x + 0.38, 1.7, -3.35); for (let j = 0; j < 12; j++) sbox(0.76, 0.035, 0.035, woodM, x, 0.2 + j * 0.27, -3.35); }
// basketball hoop
sbox(1.8, 1.05, 0.05, std(0xffffff, 0.4, 0, { transparent: true, opacity: 0.6 }), 4.2, 4.0, -3.3); sbox(0.6, 0.45, 0.06, std(0xff6a30, 0.6, 0, { emissive: 0x401000 }), 4.2, 3.75, -3.27);
const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), std(0xff5a20, 0.4, 0.3)); hoop.rotation.x = Math.PI / 2; hoop.position.set(4.2, 3.05, -3.0); scene.add(hoop);
// beam, rope, bell
const BEAM_Y = 7.8; sbox(14, 0.3, 0.3, std(0x2a2c33, 0.5, 0.5), 0, BEAM_Y + 0.15, 0);
const ropeTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#b8955a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,45,20,.7)'; g.lineWidth = 5; for (let y = -64; y < h + 64; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 40); g.stroke(); } });
ropeTex.wrapS = ropeTex.wrapT = THREE.RepeatWrapping; ropeTex.repeat.set(1, 14);
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, BEAM_Y - 0.3, 10), std(0xffffff, 0.85, 0, { map: ropeTex })); rope.position.set(0, 0.3 + (BEAM_Y - 0.3) / 2, 0); rope.castShadow = true; scene.add(rope);
const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), std(0xa07a40, 0.9)); knot.position.set(0, 0.32, 0); scene.add(knot);
const bellG = new THREE.Group(); bellG.position.set(0.55, BEAM_Y, 0); scene.add(bellG);
const goldM = std(0xffc040, 0.25, 0.9, { emissive: 0x302000 });
{ const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), std(0x333333, 0.5, 0.6)); arm.position.y = -0.17; bellG.add(arm);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.2, 0.28, 16, 1, true), goldM); b.material.side = THREE.DoubleSide; b.position.y = -0.47; bellG.add(b);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), goldM); cap.position.y = -0.33; bellG.add(cap); }
const mat = sbox(2.4, 0.12, 2.0, std(0x2f5fb0, 0.7), 0, 0.06, 0.1);
// lamps
const LAMP = [], lampL = [];
for (const [x, z] of [[-3, -0.5], [0, 1.8], [3, -0.5], [0, -2.2]]) { const m = sbox(1.2, 0.08, 0.3, std(0xffffff, 0.4, 0, { emissive: 0xfff2d8, emissiveIntensity: 2 }), x, 8.2, z); LAMP.push(m); const l = new THREE.PointLight(0xfff0d8, 8, 14, 1.4); l.position.set(x, 7.8, z); scene.add(l); lampL.push(l); }
const spot = new THREE.SpotLight(0xffd8b0, 0, 14, 0.32, 0.6, 1.1); spot.position.set(0.3, 8.3, 1.2); spot.target.position.set(0, 3.5, 0); spot.castShadow = true; scene.add(spot, spot.target);
const rim = new THREE.PointLight(0xff2a3d, 6, 5, 1.6); scene.add(rim);

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.6)'; hero.glowK = 0.45;
const LPOS = [[-1.7, 0.2], [-1.15, 0.85], [-2.1, -0.7], [1.2, 0.85], [1.75, 0.2]];
const LFIN = [[-1.3, 0.9], [-0.7, 1.4], [-1.7, 0.0], [0.8, 1.4], [1.4, 0.9]];
const laughers = LPOS.map(() => { const c = makeChar(false); c.grey = 1; return c; });
const handsMid = (ch, out) => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return out.addVectors(a, b).multiplyScalar(0.5); };
const _hm = new THREE.Vector3();
let heroH = 0;
function onRope(h, ph, shake = 0, t = 0, pose) {
  const c = 0.5 - 0.5 * Math.cos(ph * Math.PI); let p = pose || mixPose(CLA, CLB, c);
  if (shake) { p = { ...p, head: p.head + Math.sin(t * 43) * 0.05 * shake, lean: p.lean + Math.sin(t * 29) * 0.03 * shake, L: [p.L[0] + Math.sin(t * 31) * 0.08 * shake, p.L[1], p.L[2]], R: [p.R[0] + Math.sin(t * 37) * 0.08 * shake, p.R[1], p.R[2]] }; }
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, 0, 0); handsMid(hero, _hm); hero.root.position.set(-_hm.x, h, -_hm.z + 0.02); heroH = h; }
function standHero(pose, z = 0.45) { applyPose(hero, pose); orient(hero, [0, 0, 1]); hero.root.position.set(0, 0.12, z); heroH = 0; }
// climbing height: smooth push per arm cycle
const climbH = (t, t0, t1, h0, h1) => { const u = prog(t, t0, t1); const steps = Math.max(1, Math.round((h1 - h0) / 0.32)); const f = u * steps, k = Math.floor(f), r = f - k; return lerp(h0, h1, (Math.min(k, steps) + (k < steps ? ease(clamp(r / 0.6)) : 0)) / steps); };
let maxH = 0;
function heroAt(t) {
  hero.root.visible = true; const day = dayAt(t); setBulk(hero, 0.12 + 0.7 * Math.pow((day - 1) / 364, 0.7));
  if (t < D1) {
    if (t < 1.3) { standHero(breathe(LOOKUP, t)); maxH = 0; return; }
    if (t < 3.4) { const h = 0.15 + 0.25 * Math.sin(prog(t, 1.4, 3.3) * Math.PI); onRope(Math.max(0.12, h), (t - 1.3) * 2.2, 1.4, t); maxH = 0.4; return; }
    if (t < 6.0) { const f = prog(t, 3.4, 3.7); standHero(f < 1 ? mixPose(CLA, SITMAT, f) : breathe(SITMAT, t), 0.35); hero.root.position.y = 0.12 - 0.0 * f; return; }
    if (t < 9.6) { const h = t < 8.6 ? climbH(t, 6.2, 8.6, 0.12, 0.9) : lerp(0.9, 0.3, ease(prog(t, 8.6, 9.2))); onRope(h, (t - 6.2) * 2.4, 1.1, t); maxH = Math.max(0.4, t > 8.6 ? 0.9 : h); return; }
    const h = climbH(t, 9.7, 11.4, 0.3, 1.0); onRope(t < 11.4 ? h : 1.0 - 0.02 * Math.sin(t * 9), t < 11.4 ? (t - 9.7) * 2.4 : 2.0, 1.6, t); maxH = Math.max(0.9, h); return; }
  if (t < LOW) { const S = shotAt(t); const h = climbH(t, S.t0, S.t1 - 0.2, S.h0, S.h1); onRope(h, (t - S.t0) * 2.6, 0.15, t); maxH = h; return; }
  if (t < D2) { const h = t < 42.6 ? climbH(t, LOW, 42.6, 4.4, 5.15) : 5.15 - 0.05 * Math.sin(t * 9); onRope(h, t < 42.6 ? (t - LOW) * 1.6 : 1.0, 0.8 + 0.8 * prog(t, LOW, 43.5), t); maxH = h; return; }
  if (t < 44.9) { const h = climbH(t, D2, 44.75, 5.15, TOPH); onRope(h, (t - D2) * 3.2, 0, t); maxH = h; return; }
  const r = ease(prog(t, 44.9, 45.1)) * (1 - ease(prog(t, 45.5, 45.8))); const v = ease(prog(t, 46.0, 46.6));
  const top = { ...CLA, aR: [0.1, 2.9, 0.1, 0], head: -0.35 }; let p = mixPose(mixPose(CLA, RING, r), top, v); onRope(TOPH, 0, 0, t, breathe(p, t)); maxH = TOPH;
}
const bubbles = [];
function laugherAt(i, t) {
  const ch = laughers[i]; ch.tag = null; bubbles[i] = null;
  if (t >= 46.2 && t < CARD) { const [x, z] = LFIN[i]; ch.root.visible = true; const w = prog(t, 46.2 + i * 0.15, 47.6 + i * 0.15); const sx = x < 0 ? -4.2 : 4.2;
    if (w < 1) { applyPose(ch, gaitPose(t * 1.6 + i, false)); standAt(ch, [lerp(sx, x, w), 0, lerp(2.6, z, w)], [x - sx, 0, z - 2.6]); return; }
    applyPose(ch, breathe({ ...STARE, head: -0.6, lean: -0.1 }, t + i, 0.4)); standAt(ch, [x, 0, z], [-x * 0.8, 0, -z * 0.5 + 0.3]);
    const B = ['...', 'BRO?!', '...', 'NO WAY', '...']; if (t > 48.2 + i * 0.25) bubbles[i] = { s: B[i], t0: 48.2 + i * 0.25 }; return; }
  const S = t < D1 ? { t0: 0, modes: t < 6 ? ['point', 'laugh', 'belly', 'point', 'laugh'] : ['belly', 'laugh', 'point', 'laugh', 'belly'], bub: t < 6 ? ['HAHA', 'WEAK', 'LOL', 'GIVE UP', null] : [null, 'TOO HEAVY', null, 'FALL!', null] } : t < LOW ? shotAt(t) : null;
  const mode = S ? S.modes[i] : null;
  if (!mode) { ch.root.visible = false; return; }
  ch.root.visible = true; let [x, z] = LPOS[i]; const lt = t * 1 + i * 0.37;
  const bob = Math.abs(Math.sin(lt * 9)); let p;
  if (mode === 'point') p = { ...POINT, lean: POINT.lean - 0.05 * bob, head: POINT.head - 0.08 * bob, py: -0.02 * bob };
  else if (mode === 'laugh') p = { ...LAUGHB, lean: LAUGHB.lean - 0.07 * bob, py: -0.02 * bob };
  else if (mode === 'belly') p = { ...BELLY, lean: BELLY.lean + 0.08 * bob, py: -0.03 * bob };
  else if (mode === 'cross') p = breathe(CROSS, lt, 0.5);
  else if (mode === 'stare') p = breathe({ ...STARE, head: -0.3 }, lt, 0.5);
  else if (mode === 'walk') { const w = prog(t, S.t0 + 0.4, S.t1 - 0.1); x = lerp(x, -4.2, w); z = lerp(z, 2.6, w); p = gaitPose(t * 1.6, false); standAt(ch, [x, 0, z], [-4.2 - LPOS[i][0], 0, 2.6 - LPOS[i][1]]); applyPose(ch, p); return; }
  applyPose(ch, p); standAt(ch, [x, 0, z], [-x, 0, -z + 0.4]);
  const b = S.bub[i]; if (b) { const tb = S.t0 + (S.t0 < D1 ? (t < 6 ? 0.5 + i * 0.8 : 6.3 + i * 0.7) : 0.3 + i * 0.12); if (t > tb) bubbles[i] = { s: b, t0: tb }; }
}
// ---------- 2D overlay helpers ----------
function bubble(ch, b, t) {
  const hd = scr(ch.neck, 0, 0.17, 0); const a = prog(t, b.t0, b.t0 + 0.12), s = lerp(1.5, 1, easeOut(prog(t, b.t0, b.t0 + 0.22)));
  if (a <= 0) return; octx.save(); octx.globalAlpha = a; const fs = b.s === '...' ? 46 : 40; octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '2px';
  const w = octx.measureText(b.s).width + 44, h = fs + 34; const bx = clamp(hd.x, w / 2 + 16, W - w / 2 - (TT ? 150 : 16)), by = hd.y - 150 - (ch === laughers[1] || ch === laughers[3] ? 0 : 75);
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
function bigCaption(lines, t0, t1, t, y = 410) {
  const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s);
  lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null));
  octx.restore();
}
function sparks(t, k) { if (k <= 0) return; const p = scr(hero.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 460, y = p.y + 80 - ph * 420;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.8; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore(); }
function sweat(t, k) { if (k <= 0) return; const hd = scr(hero.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i / 6) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff'; octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 80, hd.y - 10 + ph * 110, 5, 9, 0, 0, 7); octx.fill(); }
  octx.restore(); }

function chalk(t, t0, k = 1) { const d = t - t0; if (d < 0 || d > 0.8) return; octx.save();
  for (const s of ['L', 'R']) { const hp = scr(hero.arms[s].hand); for (let i = 0; i < 14; i++) { const a = rnd(i + (s === 'L' ? 0 : 40)) * Math.PI * 2, r = (20 + 90 * rnd(i + 9)) * easeOut(d / 0.8);
    octx.globalAlpha = k * 0.55 * (1 - d / 0.8); octx.fillStyle = '#f4f4f6'; octx.beginPath(); octx.arc(hp.x + Math.cos(a) * r, hp.y + Math.sin(a) * r * 0.6 - d * 40, 6 + 10 * rnd(i + 3) * d, 0, 7); octx.fill(); } }
  octx.restore(); }
// breath vapor at night
function counter(t, alpha) {
  if (alpha <= 0) return; const v = showH(maxH), x = 70, y = 1345; const done = maxH >= TOPH - 0.01; const bump = 1 + 0.3 * pulse(t, 11.4, 0.3) + 0.3 * pulse(t, 44.75, 0.25);
  octx.save(); octx.globalAlpha = alpha; octx.fillStyle = 'rgba(6,6,8,.82)'; octx.strokeStyle = done ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.25)'; octx.lineWidth = 3;
  if (done) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(x, y - 95, 330, 170, 22); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('MAX HEIGHT', x + 30, y - 56, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'left');
  octx.save(); octx.translate(x + 30, y + 18); octx.scale(bump, bump); text(done ? 'TOP' : `${v.toFixed(1)} m`, 0, 0, done ? 104 : 84, 900, done ? '#ff2a3d' : v < 0.5 ? '#9a9da4' : '#fff', 0, 1, 'left', done ? 'rgba(255,42,61,.9)' : null); octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.12)'; octx.fillRect(x + 30, y + 62, 270, 6); octx.fillStyle = '#ff2a3d'; octx.fillRect(x + 30, y + 62, 270 * Math.min(1, v / 6), 6);
  octx.restore(); }
function ringWaves(t) { const d = t - 45.0; if (d < 0 || d > 2.5) return; const b = scr(bellG, 0, -0.45, 0); octx.save(); octx.strokeStyle = '#ffd060'; octx.lineWidth = 6; octx.shadowColor = '#ffb020'; octx.shadowBlur = 20;
  for (let i = 0; i < 4; i++) { const ph = (d * 1.4 - i * 0.22); if (ph < 0 || ph > 1) continue; octx.globalAlpha = (1 - ph) * 0.9; const r = 30 + ph * 260; octx.beginPath(); octx.arc(b.x, b.y, r, -2.4, -0.7); octx.stroke(); octx.beginPath(); octx.arc(b.x, b.y, r, 0.7, 2.4); octx.stroke(); } octx.restore(); }
function camAt(t) {
  const h = heroH;
  if (t < D1) { const u = prog(t, 0, D1); return { cp: [lerp(0.2, -0.1, u), 1.5, lerp(7.2, 5.8, u)], look: [0, 1.55, 0], fov: 40 }; }
  if (t < LOW) { const S = shotAt(t), u = prog(t, S.t0, S.t1);
    if (S.cam === 'wide') return { cp: [lerp(-0.3, 0.3, u), 1.6 + 0.35 * h, 9.2 - 0.6 * u], look: [0, Math.max(2.2, h + 1.0), 0], fov: 46 };
    if (S.cam === 'side') return { cp: [-2.7, h + 1.3, 4.0 - 0.4 * u], look: [0, h + 1.0, 0], fov: 40 };
    if (S.cam === 'below') return { cp: [0.8, 0.5, 2.4 - 0.3 * u], look: [0, h + 1.4, 0], fov: 54 };
    return { cp: [1.0, h + 3.0 - 0.3 * u, 2.6], look: [0, h + 0.4, 0], fov: 48 }; }
  if (t < D2) { const u = ease(prog(t, LOW, D2)); return { cp: [lerp(-0.8, 0.3, u), h + lerp(0.6, 1.0, u), lerp(5.0, 3.2, u)], look: [0, h + 1.0, 0], fov: 42 }; }
  if (t < 45.8) return { cp: [1.3, h + 0.1, 3.6], look: [0.25, h + 1.5, 0], fov: 50 };
  const u = ease(prog(t, 45.8, 48.0)); return { cp: [lerp(1.3, 0, u), lerp(h + 0.1, 2.0, u), lerp(3.6, 10.5, u)], look: [lerp(0.25, 0, u), lerp(h + 1.6, 3.9, u), 0], fov: lerp(52, 50, u) };
}
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const low = prog(t, LOW, LOW + 0.6) * (t < D2 ? 1 : 0), fin = t >= D2 ? 1 : 0, nightK = t >= LOW ? 1 : 0, TOPR = 45.0;
  if (t < CARD) {
    heroAt(t); laughers.forEach((_, i) => laugherAt(i, t));
    const day = !nightK; lampL.forEach(l => l.intensity = day ? 9 : fin ? 4 : 0); LAMP.forEach(m => m.material.emissiveIntensity = day ? 2 : fin ? 0.6 : 0.05);
    winM.emissive.setHex(day ? 0xcfe2ff : 0x060a18); winM.emissiveIntensity = day ? 0.55 : 0.5; key.intensity = day ? 1.6 : 0.15; hemi.intensity = day ? 1.0 : 0.2;
    scene.background.setHex(0x0a0c12); scene.fog.color.setHex(day ? 0x2a2f3a : 0x05070d); scene.fog.density = day ? 0.006 : 0.03;
    spot.intensity = nightK ? 60 : 0; spot.target.position.set(0, heroH + 1, 0);
    rim.position.set(0, heroH + 1.4, -0.7); rim.intensity = 4 + 6 * low + 14 * fin * (0.6 + 0.4 * pulse(t, TOPR, 0.6));
    const sw = t > TOPR ? 0.55 * Math.sin((t - TOPR) * 13) * Math.exp(-(t - TOPR) / 1.4) : 0; bellG.rotation.z = sw; goldM.emissiveIntensity = 1 + 3 * pulse(t, TOPR, 0.8);
    const cam = camAt(t); const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.4) + 0.06 * pulse(t, TOPR, 0.3) + 0.008 * low; const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
    bloom.strength = 0.45 + 0.35 * fin; renderer.toneMappingExposure = day ? 1.2 : 1.35;
    composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    chalk(t, 1.4, 1); chalk(t, 6.2, 0.8); chalk(t, 9.7, 1); for (const S of SHOTS) chalk(t, S.t0 + 0.02, 0.6); chalk(t, D2, 1.2);
    sparks(t, fin * 1.2 + (t > D1 && t < LOW ? 0.3 : 0));
    hero.glowK = 0.45 + 0.4 * fin;
    drawSticks([hero, ...laughers], null, t);
    sweat(t, low + (t < D1 ? 0.6 : 0)); ringWaves(t);
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.35 + 0.3 * nightK})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (low > 0) overlay('#0a1530', 0.15 * low);
    if (!CLEAN) {
      bubbles.forEach((b, i) => { if (b && laughers[i].root.visible) bubble(laughers[i], b, t); });
      const hy = TT ? 230 : 190; const pa = prog(t, 0.05, 0.35); const dd = dayAt(t);
      pill(`DAY ${dd}`, hy, dd === 365, pa, (t > D1 && t < LOW ? 1 + 0.08 * pulse(t, shotAt(t).t0, 0.2) : 1) * (1 + 0.18 * pulse(t, D2, 0.35)), dd >= 100 ? 360 : 330);
      text(t < LOW ? 'ROPE CLIMB  ·  GYM CLASS' : t < D2 ? 'ROPE CLIMB  ·  11:48 PM' : 'ROPE CLIMB  ·  THE BELL', W / 2, hy + 92, 30, 800, 'rgba(255,255,255,.85)', 6, pa);
      counter(t, prog(t, 0.2, 0.5) * (t < 46 ? 1 : 1 - prog(t, 46, 46.3)));
      const C = [[[['ROPE CLIMB', '#fff', 84], ['TEST.', RED, 120]], 1.0, 5.8], [[["HE COULDN'T", '#fff', 80], ['CLIMB IT.', RED, 92]], 6.0, 9.7], [[['BUT HE HELD ON.', '#fff', 86]], 9.9, 11.3], [[['ONE METER.', RED, 120]], 11.4, 11.95],
        [[['HE CAME', '#fff', 92], ['BACK.', RED, 92]], 12.1, 14.6], [[['EVERY', '#fff', 92], ['DAY.', RED, 92]], 14.8, 17.3], [[['THEY GOT', '#fff', 92], ['QUIET.', RED, 92]], 17.5, 20.0], [[['HIGHER.', '#fff', 100]], 20.2, 22.7],
        [[['AND', '#fff', 92], ['HIGHER.', RED, 92]], 22.9, 25.4], [[['THEY', '#fff', 92], ['LEFT.', RED, 92]], 25.6, 28.1], [[['HE', '#fff', 92], ['STAYED.', RED, 92]], 28.3, 30.8], [[['NO CROWD.', '#fff', 92], ['NO EXCUSES.', RED, 92]], 31.0, 33.4],
        [[['JUST THE', '#fff', 92], ['ROPE.', RED, 92]], 33.6, 35.9], [[['ALONE.', '#fff', 96]], 36.2, 39.6], [[['ARMS', '#fff', 92], ['ON FIRE.', RED, 92]], 39.8, 42.4], [[['ONE MORE', '#fff', 96], ['PULL.', RED, 96]], 42.5, 43.75],
        [[['TOO WEAK?', RED, 140]], 46.6, 49.9], [[['LOOK', '#fff', 110], ['UP.', RED, 130]], 50.0, 52.3], [[["THEY'RE STILL", '#fff', 84], ['AT THE', '#fff', 84], ['BOTTOM.', RED, 104]], 52.4, 55.9]];
      for (const [l, a, b] of C) bigCaption(l, a, b, t);
      bigCaption([['DING.', RED, 170]], TOPR, 46.4, t, 430);
      if (!TT) text('EVERYONE QUITS. ONE STAYS.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.85 * pulse(t, D2, 0.3));
    for (const S of SHOTS.slice(1)) overlay('#fff', 0.22 * pulse(t, S.t0, 0.12));
    overlay('#ff2a3d', 0.25 * pulse(t, TOPR, 0.25) + 0.15 * pulse(t, 11.4, 0.2));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('They laughed from the bottom.', W / 2, 860 - 20 * (1 - a1), 56, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('THE TOP', 1, 0); octx.fillText('IS QUIET.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
