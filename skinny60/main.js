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
// ================= THEY CALLED HIM SKINNY — one year of pull-ups, 60 s =================
const D1 = 12, D2 = 44, CARD = 56;
const BAR_Y = 1.98;
const HERO = [0, 0, 0];

// ---------- poses ----------
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
const TOPP = { lean: 0, head: 0.05, L: [0.5, -1.0, 0.06], R: [0.38, -1.15, 0.06], aL: [0, 1.15, 0, 2.05], aR: [0, 1.15, 0, 2.05] };
const POINT = { lean: -0.1, head: -0.15, L: [0, 0, 0.08], R: [0, 0, 0.08], aL: [0.45, 0.3, 1.55, 0], aR: [1.45, 0.12, 0.05, 0] };
const BELLY = { lean: 0.28, head: 0.25, L: [0.12, -0.2, 0.08], R: [0.12, -0.2, 0.08], aL: [0.5, 0.3, 1.55, 0], aR: [0.5, 0.3, 1.55, 0] };
const LAUGHB = { lean: -0.2, head: -0.35, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.3, 0.5, 1.4, 0], aR: [0.3, 0.5, 1.4, 0] };
const CROSS = { lean: -0.03, head: 0, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [0.95, 0.42, 1.95, 0], aR: [0.95, 0.42, 1.95, 0] };
const STARE = { lean: 0, head: 0.04, L: [0, 0, 0.07], R: [0, 0, 0.07], aL: [0.04, 0.12, 0.12, 0], aR: [0.04, 0.12, 0.12, 0] };
const SHAME = { lean: 0.12, head: 0.45, L: [0, 0, 0.06], R: [0, 0, 0.06], aL: [0.05, 0.05, 0.1, 0], aR: [0.05, 0.05, 0.1, 0] };

// ---------- shots ----------
const SHOTS = [
  { t0: 0, t1: 6, day: 1, r0: 0, r1: 0, per: 1.6, modes: ['point', 'laugh', 'belly', 'point', 'laugh'], bub: ['SKINNY', 'HAHA', 'NOODLE ARMS', 'LOL', 'GO HOME'], cam: { cp: [0, 1.45, 6.6], look: [0, 1.8, 0], fov: 34, push: 0.8 } },
  { t0: 6, t1: D1, day: 1, r0: 0, r1: 1, per: 1.6, modes: ['belly', 'laugh', 'point', 'laugh', 'belly'], bub: [null, 'TOOTHPICK', null, 'ZERO!', null], cam: { cp: [0.75, 0.6, 4.8], look: [0, 1.8, 0], fov: 40, push: 0.5 } },
  { t0: D1, t1: 14.7, day: 2, r0: 1, r1: 2, per: 1.1, modes: ['laugh', 'point', 'laugh', 'belly', 'point'], bub: ['AGAIN?', null, 'LOL', null, null], cam: { cp: [0.75, 0.45, 5.0], look: [0, 1.8, 0], fov: 40, push: 0.4 } },
  { t0: 14.7, t1: 17.4, day: 14, r0: 2, r1: 4, per: 0.95, modes: ['laugh', 'stare', null, 'point', 'cross'], bub: [null, null, null, 'STILL?', null], cam: { cp: [-1.5, 1.4, 5.6], look: [0, 1.67, 0], fov: 36, push: 0.4 } },
  { t0: 17.4, t1: 20.1, day: 40, r0: 4, r1: 7, per: 0.85, modes: [null, 'cross', null, 'stare', 'cross'], bub: [], cam: { cp: [0.25, 1.55, 3.6], look: [0, 1.92, 0], fov: 38, push: 0.3 } },
  { t0: 20.1, t1: 22.8, day: 80, r0: 7, r1: 11, per: 0.8, modes: ['stare', null, 'stare', null, 'cross'], bub: [], cam: { cp: [1.5, 1.3, 5.6], look: [-0.1, 1.63, 0], fov: 36, push: 0.4 } },
  { t0: 22.8, t1: 25.5, day: 130, r0: 11, r1: 15, per: 0.75, modes: ['stare', null, null, 'stare', null], bub: [], cam: { cp: [-0.6, 0.8, 3.9], look: [0, 1.73, 0], fov: 42, push: 0.35 } },
  { t0: 25.5, t1: 28.2, day: 180, r0: 15, r1: 19, per: 0.72, modes: ['walk', null, null, null, null], bub: [], cam: { cp: [0, 2.5, 6.8], look: [0, 1.5, 0], fov: 36, push: 0.5 } },
  { t0: 28.2, t1: 30.9, day: 230, r0: 19, r1: 23, per: 0.7, modes: [null, null, null, null, null], bub: [], cam: { cp: [0.75, 0.45, 5.0], look: [0, 1.8, 0], fov: 40, push: 0.4 } },
  { t0: 30.9, t1: 33.6, day: 280, r0: 23, r1: 26, per: 0.68, modes: [null, null, null, null, null], bub: [], cam: { cp: [-1.5, 1.4, 5.6], look: [0, 1.67, 0], fov: 36, push: 0.4 } },
  { t0: 33.6, t1: 36, day: 320, r0: 26, r1: 28, per: 0.66, modes: [null, null, null, null, null], bub: [], cam: { cp: [0.25, 1.55, 3.6], look: [0, 1.92, 0], fov: 38, push: 0.3 } },
];
const LOW = 36;
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1);
function dayAt(t) { if (t < LOW) return shotAt(t).day; if (t < D2) return 364; return 365; }

// ---------- outdoor workout park ----------
// time of day (hours) across the video: sunrise -> noon -> sunset -> night
function hourAt(t) {
  if (t < D1) return lerp(5.9, 7.2, t / D1);
  if (t < LOW) return lerp(8.0, 19.6, Math.pow(prog(t, D1, LOW), 0.95));
  if (t < D2) return lerp(21.6, 23.2, prog(t, LOW, D2));
  return 23.5;
}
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
const grassTex = noiseTex('#3d5a2c', 26000, 0.22); grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(14, 14);
const rubberTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a3c42'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#36383e' : '#404249'; g.fillRect(i * 128 + 1, j * 128 + 1, 126, 126); }
  for (let i = 0; i < 26000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
rubberTex.wrapS = rubberTex.wrapT = THREE.RepeatWrapping; rubberTex.repeat.set(3, 2);
const asphaltTex = noiseTex('#2c2d31', 22000, 0.16); asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping; asphaltTex.repeat.set(10, 1);
const hemi = new THREE.HemisphereLight(0xbcd4ff, 0x3a3420, 0.6); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1dc, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const moonL = new THREE.DirectionalLight(0x8fa6ff, 0); moonL.position.set(-6, 10, 4); scene.add(moonL);
const grass = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), std(0xffffff, 0.95, 0, { map: grassTex })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
const groundM = std(0xffffff, 0.9, 0, { map: rubberTex });
const pad = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 5), groundM); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.012, -0.6); pad.receiveShadow = true; scene.add(pad);
const curbM = std(0x8a8a8e, 0.8);
box(7.7, 0.06, 0.1, curbM, 0, 0.03, -3.1); box(7.7, 0.06, 0.1, curbM, 0, 0.03, 1.9); box(0.1, 0.06, 5.0, curbM, -3.8, 0.03, -0.6); box(0.1, 0.06, 5.0, curbM, 3.8, 0.03, -0.6);
const path = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.6), std(0xffffff, 0.8, 0, { map: asphaltTex })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.008, 3.4); path.receiveShadow = true; scene.add(path);
// equipment (powder-coated steel)
const metal = std(0xb9bcc4, 0.28, 0.9), steelG = std(0x1f3a2e, 0.45, 0.6), dark = std(0x222228, 0.6, 0.4);
const post = (x, z, hgt, r = 0.05, m = steelG) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.1, hgt, 14), m); c.position.set(x, hgt / 2, z); c.castShadow = true; c.receiveShadow = true; scene.add(c); return c; };
const rod = (x0, y0, z0, x1, y1, z1, r = 0.022, m = metal) => { const v = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 12), m); c.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); c.castShadow = true; scene.add(c); return c; };
post(-0.78, -0.05, 2.35, 0.055); post(0.78, -0.05, 2.35, 0.055); rod(-0.85, BAR_Y, 0, 0.85, BAR_Y, 0, 0.022); rod(-0.78, BAR_Y, -0.05, -0.78, BAR_Y, 0, 0.03, steelG); rod(0.78, BAR_Y, -0.05, 0.78, BAR_Y, 0, 0.03, steelG);
for (const x of [-0.78, 0.78]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), steelG); cap.position.set(x, 2.35, -0.05); scene.add(cap); }
// high bar + low bar to the side
post(1.7, -1.2, 2.6, 0.05); post(2.9, -1.2, 2.6, 0.05); rod(1.7, 2.5, -1.2, 2.9, 2.5, -1.2); post(3.3, -1.2, 1.4, 0.045); rod(2.9, 1.3, -1.2, 3.3, 1.3, -1.2);
// parallel (dip) bars
for (const z of [-2.0, -1.55]) { post(-2.2, z, 1.2, 0.045); post(-1.2, z, 1.2, 0.045); rod(-2.25, 1.2, z, -1.15, 1.2, z, 0.028); }
// monkey bars ladder in the back
for (const x of [-2.9, 2.2]) for (const z of [-2.75, -2.35]) post(x, z, 2.3, 0.05);
rod(-2.9, 2.3, -2.75, 2.2, 2.3, -2.75, 0.03, steelG); rod(-2.9, 2.3, -2.35, 2.2, 2.3, -2.35, 0.03, steelG);
for (let x = -2.7; x < 2.1; x += 0.3) rod(x, 2.3, -2.75, x, 2.3, -2.35, 0.016);
// bench + trash bin
box(1.4, 0.06, 0.4, std(0x6b4a2e, 0.8), 1.9, 0.45, 1.25); box(1.4, 0.05, 0.08, std(0x6b4a2e, 0.8), 1.9, 0.72, 1.07);
for (const x of [1.3, 2.5]) box(0.06, 0.45, 0.36, dark, x, 0.225, 1.25);
const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.7, 14), steelG); bin.position.set(-2.6, 0.35, 1.3); bin.castShadow = true; scene.add(bin);
// fence
for (let x = -3.8; x <= 3.81; x += 0.95) post(x, -3.25, 1.1, 0.025, dark);
rod(-3.8, 1.05, -3.25, 3.8, 1.05, -3.25, 0.018, dark); rod(-3.8, 0.55, -3.25, 3.8, 0.55, -3.25, 0.014, dark);
// tracker poster on a notice board
const posterCv = document.createElement('canvas'); posterCv.width = 512; posterCv.height = 680; const posterTex = new THREE.CanvasTexture(posterCv); posterTex.colorSpace = THREE.SRGBColorSpace;
let posterDay = -1;
function drawPoster(day) {
  if (day === posterDay) return; posterDay = day; const g = posterCv.getContext('2d');
  g.fillStyle = '#ece4d2'; g.fillRect(0, 0, 512, 680); g.fillStyle = '#16161a'; g.font = '900 64px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('PULL-UPS', 256, 82);
  g.fillStyle = '#d11f30'; g.font = '800 26px Inter, sans-serif'; g.fillText('EVERY DAY  ·  1 YEAR', 256, 124);
  const done = Math.floor(52 * (day - 1) / 364);
  for (let i = 0; i < 52; i++) { const c = i % 8, r = Math.floor(i / 8), x = 34 + c * 56, y = 160 + r * 66; g.strokeStyle = '#8a8478'; g.lineWidth = 2; g.strokeRect(x, y, 48, 58);
    if (i < done || day >= 365) { g.strokeStyle = '#d11f30'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 10, y + 12); g.lineTo(x + 38, y + 46); g.moveTo(x + 38, y + 12); g.lineTo(x + 10, y + 46); g.stroke(); } }
  g.fillStyle = '#16161a'; g.font = '800 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('52 WEEKS', 256, 652);
  posterTex.needsUpdate = true;
}
post(-1.55, -0.85, 1.4, 0.035, dark); box(0.78, 0.98, 0.04, std(0x3b2b1e, 0.8), -1.55, 1.75, -0.86);
const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), std(0xffffff, 0.85, 0, { map: posterTex })); poster.position.set(-1.55, 1.75, -0.835); poster.receiveShadow = true; scene.add(poster);
// trees (low-poly)
const trunkM = std(0x4a3426, 0.9), leafM = std(0x3f6b33, 0.85, 0, { flatShading: true }), leafM2 = std(0x4f7d3a, 0.85, 0, { flatShading: true });
const TREES = [[-5.5, -5], [-3.6, -6.5], [-7.5, -8], [4.6, -5.2], [6.8, -7], [2.6, -8.5], [-1.2, -9.5], [8.5, -4], [-8.8, -3.5], [0.8, -12], [-11, -10], [11, -11], [-5, -14], [5.5, -15], [-14, -6], [14, -7]];
for (const [x, z] of TREES) { const s = 0.8 + Math.random() * 0.6; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.14 * s, 2.2 * s, 7), trunkM); tr.position.set(x, 1.1 * s, z); tr.castShadow = true; scene.add(tr);
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 - k * 0.15) * s, 0), k % 2 ? leafM2 : leafM); c.position.set(x + (Math.random() - 0.5) * 0.5 * s, (2.3 + k * 0.6) * s, z + (Math.random() - 0.5) * 0.5 * s); c.rotation.set(Math.random(), Math.random(), Math.random()); c.castShadow = true; scene.add(c); } }
// apartment blocks with windows (lit at night)
const winCv = (seed) => canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 10; y += 30) for (let x = 12; x < w - 12; x += 30) if (Math.random() < 0.42) { g.fillStyle = Math.random() < 0.75 ? '#ffcf80' : '#9fd0ff'; g.fillRect(x, y, 16, 18); } });
const bodyTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#c9bfb0'; g.fillRect(0, 0, w, h); for (let y = 14; y < h - 10; y += 30) for (let x = 12; x < w - 12; x += 30) { g.fillStyle = '#4a5664'; g.fillRect(x, y, 16, 18); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 16, 3); } for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const BLD = [[-26, -40, 10, 14, 0xc9bfb0], [-13, -46, 11, 20, 0xb8b2a8], [0, -50, 10, 16, 0xd0c4b2], [12, -44, 11, 13, 0xbab6ad], [25, -40, 10, 17, 0xc4baa8], [-38, -36, 10, 11, 0xc9c0b0], [37, -36, 10, 12, 0xbfb6a6]];
const winMats = [];
for (const [x, z, w, h, c] of BLD) { const em = winCv(); const m = new THREE.MeshStandardMaterial({ color: c, map: bodyTex, roughness: 0.9, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0 }); winMats.push(m);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), m); b.position.set(x, h / 2, z); b.receiveShadow = true; scene.add(b); box(w + 0.2, 0.4, 6.2, dark, x, h + 0.2, z); }
// street lamps
const LAMPS = [[-3.3, 2.4], [3.4, 2.4], [0.0, -3.7]]; const lampBulbs = [], lampLights = [];
for (const [x, z] of LAMPS) { post(x, z, 3.6, 0.05, dark); rod(x, 3.55, z, x + (x < 0 ? 0.5 : x > 0 ? -0.5 : 0.0), 3.65, z + (x === 0 ? 0.5 : 0), 0.03, dark);
  const hx2 = x + (x < 0 ? 0.5 : x > 0 ? -0.5 : 0), hz = z + (x === 0 ? 0.5 : 0); const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.14, 12), dark); head.position.set(hx2, 3.62, hz); scene.add(head);
  const bm = new THREE.MeshBasicMaterial({ color: 0x332a1e }); const bulbL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12), bm); bulbL.position.set(hx2, 3.54, hz); scene.add(bulbL); lampBulbs.push(bm);
  const pl = new THREE.PointLight(0xffc27a, 0, 9, 1.4); pl.position.set(hx2, 3.4, hz); scene.add(pl); lampLights.push(pl); }
const spot = new THREE.SpotLight(0xffd8a8, 0, 12, 0.45, 0.6, 1.2); spot.position.set(0.3, 3.5, 0.6); spot.target.position.set(0, 1.4, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
const rim = new THREE.PointLight(0xff2a3d, 6, 5, 1.6); rim.position.set(0, 1.7, -0.9); scene.add(rim);
// birds in the morning sky (2D)
function birds(t, k) { if (k <= 0) return; octx.save(); octx.globalAlpha = k * 0.75; octx.strokeStyle = '#1a1c22'; octx.lineWidth = 3; octx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = ((rnd(i) * 1.4 + t * (0.03 + rnd(i + 4) * 0.02)) % 1.3 - 0.15) * W, y = 300 + rnd(i + 2) * 380 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 12 + i * 2) * 8, s = 10 + rnd(i + 7) * 8;
    octx.beginPath(); octx.moveTo(x - s, y - f); octx.quadraticCurveTo(x - s * 0.4, y - 6, x, y); octx.quadraticCurveTo(x + s * 0.4, y - 6, x + s, y - f); octx.stroke(); } octx.restore(); }
// chalk puff when he grabs the bar
function chalk(t, t0, k = 1) { const d = t - t0; if (d < 0 || d > 0.8) return; octx.save();
  for (const s of ['L', 'R']) { const hp = scr(hero.arms[s].hand); for (let i = 0; i < 14; i++) { const a = rnd(i + (s === 'L' ? 0 : 40)) * Math.PI * 2, r = (20 + 90 * rnd(i + 9)) * easeOut(d / 0.8);
    octx.globalAlpha = k * 0.55 * (1 - d / 0.8); octx.fillStyle = '#f4f4f6'; octx.beginPath(); octx.arc(hp.x + Math.cos(a) * r, hp.y + Math.sin(a) * r * 0.6 - d * 40, 6 + 10 * rnd(i + 3) * d, 0, 7); octx.fill(); } }
  octx.restore(); }
// breath vapor at night
function vapor(t, k) { if (k <= 0) return; const hd = scr(hero.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i / 4) % 1; octx.globalAlpha = k * 0.25 * Math.sin(ph * Math.PI); octx.fillStyle = '#dfe6ff'; octx.beginPath(); octx.arc(hd.x + 40 + ph * 90, hd.y + 30 - ph * 60, 14 + ph * 30, 0, 7); octx.fill(); }
  octx.restore(); }
function clockStr(h) { const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); const ap = hh < 12 ? 'AM' : 'PM'; const h12 = hh % 12 === 0 ? 12 : hh % 12; return `${h12}:${String(mm).padStart(2, '0')} ${ap}`; }

// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.6)'; hero.glowK = 0.45;
const LPOS = [[-1.05, 0.25], [-0.62, 0.95], [-1.3, -0.65], [0.62, 0.95], [1.05, 0.25]];
const LFIN = [[-1.25, -0.9], [-0.85, -1.05], [-0.5, -1.15], [0.8, -1.05], [1.2, -0.9]];
const laughers = LPOS.map(() => { const c = makeChar(false); c.grey = 1; return c; });
const handsMid = (ch, out) => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return out.addVectors(a, b).multiplyScalar(0.5); };
const _hm = new THREE.Vector3();
function hangAt(c, shake = 0, t = 0) {
  const p = mixPose(HANG, TOPP, ease(c));
  if (shake) { p.head += Math.sin(t * 43) * 0.05 * shake; p.L[0] += Math.sin(t * 31) * 0.08 * shake; p.R[0] += Math.sin(t * 37) * 0.08 * shake; p.lean += Math.sin(t * 29) * 0.03 * shake; }
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, 0, 0);
  handsMid(hero, _hm); hero.root.position.set(HERO[0] - _hm.x, BAR_Y - 0.01 - _hm.y, HERO[2] - _hm.z);
}
// pull-up cycle: returns c (0 hang .. 1 top) for phase u in [0,1)
const cyc = u => u < 0.45 ? ease(u / 0.45) : (u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45));
function heroAt(t) {
  hero.root.visible = true; const day = dayAt(t); setBulk(hero, 0.9 * Math.pow((day - 1) / 364, 0.7));
  if (t < D1) { // day 1: can't do a single one... until the very end
    if (t < 7.6) { const u = (t / 1.6) % 1; hangAt(cyc(u) * 0.42, 1.0, t); return; }
    if (t < 9.8) { const f = prog(t, 7.6, 7.9); const p = f < 1 ? mixPose(HANG, { ...STAND, L: [0.6, -1.2, 0.1], R: [0.6, -1.2, 0.1], py: -0.18 }, f) : breathe(mixPose(STAND, SHAME, ease(prog(t, 7.9, 8.4))), t);
      applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, f < 1 ? lerp(0.82, 0, f * f) : 0, 0.15); return; }
    if (t < 10.2) { hangAt(0, 0.5, t); return; }
    hangAt(t < 11.4 ? lerp(0, 1, ease(prog(t, 10.2, 11.4))) : lerp(1, 0.9, prog(t, 11.4, 12)), 1.6 * (t < 11.4 ? 1 : 0.3), t); return; }
  if (t < LOW) { const S = shotAt(t); const u = ((t - S.t0) / S.per) % 1; hangAt(cyc(u), 0.15, t); return; }
  if (t < D2) { // low point: night, rain, slow, stuck halfway on the last one
    if (t < 42.6) { const u = ((t - LOW) / 1.6) % 1; hangAt(cyc(u) * 0.97, 0.8 + 0.6 * prog(t, LOW, 42.6), t); return; }
    hangAt(lerp(0, 0.55, ease(prog(t, 42.6, 43.2))) - 0.04 * Math.sin(t * 9), 1.8, t); return; }
  if (t < 45.6) { const a = D2; let c; if (t < a + 0.3) c = lerp(0.55, 1, easeOut(prog(t, a, a + 0.3))); else if (t < a + 0.55) c = lerp(1, 0.05, ease(prog(t, a + 0.3, a + 0.55))); else if (t < a + 0.85) c = lerp(0.05, 1, easeOut(prog(t, a + 0.55, a + 0.85)));
    else if (t < a + 1.1) c = lerp(1, 0.05, ease(prog(t, a + 0.85, a + 1.1))); else c = lerp(0.05, 1, easeOut(prog(t, a + 1.1, a + 1.4))); hangAt(c, 0, t); return; }
  const f = prog(t, 45.6, 45.9); const fl = ease(prog(t, 46.0, 46.5)) * (1 - ease(prog(t, 51.8, 52.3))); const vic = ease(prog(t, 52.3, 52.7));
  const p = f < 1 ? mixPose(HANG, { ...STAND, L: [0.6, -1.2, 0.1], R: [0.6, -1.2, 0.1], py: -0.18 }, f) : breathe(mixPose(mixPose({ ...STAND, py: -0.15, L: [0.5, -1.0, 0.1], R: [0.5, -1.0, 0.1] }, FLEX, fl), VICTORY, vic), t);
  applyPose(hero, p); orient(hero, [0, 0, 1]); hero.root.position.set(0, f < 1 ? lerp(0.82, 0, f * f) : 0, 0.15);
}
const bubbles = [];
function laugherAt(i, t) {
  const ch = laughers[i]; ch.tag = null; bubbles[i] = null;
  if (t >= 46.2 && t < CARD) { const [x, z] = LFIN[i]; ch.root.visible = true; const w = prog(t, 46.2 + i * 0.15, 47.6 + i * 0.15); const sx = x < 0 ? -4.2 : 4.2;
    if (w < 1) { applyPose(ch, gaitPose(t * 1.6 + i, false)); standAt(ch, [lerp(sx, x, w), 0, lerp(2.6, z, w)], [x - sx, 0, z - 2.6]); return; }
    applyPose(ch, breathe(STARE, t + i, 0.4)); standAt(ch, [x, 0, z], [-x * 0.6, 0, 1.4]);
    const B = ['...', 'BRO?!', '...', 'NO WAY', '...']; if (t > 48.2 + i * 0.25) bubbles[i] = { s: B[i], t0: 48.2 + i * 0.25 }; return; }
  const S = t < LOW ? shotAt(t) : null; const mode = S ? S.modes[i] : null;
  if (!mode) { ch.root.visible = false; return; }
  ch.root.visible = true; let [x, z] = LPOS[i]; const lt = t * 1 + i * 0.37;
  const bob = Math.abs(Math.sin(lt * 9)); let p;
  if (mode === 'point') p = { ...POINT, lean: POINT.lean - 0.05 * bob, head: POINT.head - 0.08 * bob, py: -0.02 * bob };
  else if (mode === 'laugh') p = { ...LAUGHB, lean: LAUGHB.lean - 0.07 * bob, py: -0.02 * bob };
  else if (mode === 'belly') p = { ...BELLY, lean: BELLY.lean + 0.08 * bob, py: -0.03 * bob };
  else if (mode === 'cross') p = breathe(CROSS, lt, 0.5);
  else if (mode === 'stare') p = breathe(STARE, lt, 0.5);
  else if (mode === 'walk') { const w = prog(t, S.t0 + 0.4, S.t1 - 0.1); x = lerp(x, -4.2, w); z = lerp(z, 2.6, w); p = gaitPose(t * 1.6, false); standAt(ch, [x, 0, z], [-4.2 - LPOS[i][0], 0, 2.6 - LPOS[i][1]]); applyPose(ch, p); return; }
  applyPose(ch, p);
  const dx = HERO[0] - x, dz = HERO[2] - z; standAt(ch, [x, 0, z], [dx, 0, dz + 1.3]);
  const b = S.bub[i]; if (b) { const tb = S.t0 + (S.t0 < D1 ? 0.6 + i * 0.9 : 0.3 + i * 0.12); if (t > tb) bubbles[i] = { s: b, t0: tb }; }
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
function repsAt(t) {
  if (t < D1) return t < 11.4 ? 0 : 1;
  if (t < LOW) { const S = shotAt(t); return Math.round(lerp(S.r0, S.r1, Math.pow(prog(t, S.t0 + 0.1, S.t1 - 0.3), 0.8))); }
  if (t < D2) return t < 37.6 ? 28 : t < 39.2 ? 29 : 30;
  return t < D2 + 0.3 ? 30 : t < D2 + 0.85 ? 31 : t < D2 + 1.4 ? 32 : 33;
}
function counter(t, alpha) {
  if (alpha <= 0) return; const r = repsAt(t), x = 70, y = 1345; const done = t >= D2 + 1.4; const bump = 1 + 0.18 * pulse(t, Math.floor(t * 8) / 8, 0.06) * (t > D1 && t < LOW ? 1 : 0) + 0.3 * pulse(t, 11.4, 0.3) + 0.3 * pulse(t, D2 + 1.4, 0.25);
  octx.save(); octx.globalAlpha = alpha; octx.fillStyle = 'rgba(6,6,8,.82)'; octx.strokeStyle = done ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.25)'; octx.lineWidth = 3;
  if (done) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(x, y - 95, 330, 170, 22); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  text('MAX PULL-UPS', x + 30, y - 56, 26, 800, 'rgba(255,255,255,.7)', 5, 1, 'left');
  octx.save(); octx.translate(x + 30, y + 18); octx.scale(bump, bump); text(String(r), 0, 0, 104, 900, done ? '#ff2a3d' : r === 0 ? '#9a9da4' : '#fff', 0, 1, 'left', done ? 'rgba(255,42,61,.9)' : null); octx.restore();
  octx.fillStyle = 'rgba(255,255,255,.12)'; octx.fillRect(x + 30, y + 62, 270, 6); octx.fillStyle = '#ff2a3d'; octx.fillRect(x + 30, y + 62, 270 * Math.min(1, r / 33), 6);
  octx.restore();
}
function bigCaption(lines, t0, t1, t, y = 410) {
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

function camAt(t) {
  if (t < LOW) { const S = shotAt(t), c = S.cam, u = prog(t, S.t0, S.t1); const cp = [...c.cp]; const dir = [c.look[0] - cp[0], c.look[1] - cp[1], c.look[2] - cp[2]], L = Math.hypot(...dir);
    for (let k = 0; k < 3; k++) cp[k] += dir[k] / L * c.push * u; return { cp, look: c.look, fov: c.fov }; }
  if (t < D2) { const u = ease(prog(t, LOW, D2)); return { cp: [lerp(-0.4, 0.15, u), lerp(1.5, 1.7, u), lerp(5.4, 3.8, u)], look: [0, lerp(1.7, 1.8, u), 0], fov: 38 }; }
  if (t < 45.6) { const u = prog(t, D2, 45.6); return { cp: [lerp(0.6, 0.45, u), lerp(0.6, 0.75, u), lerp(3.6, 3.3, u)], look: [0, 1.9, 0], fov: 44 }; }
  const u = ease(prog(t, 45.6, 47.6)), o = 0.6 * Math.sin((t - 47.6) * 0.35) * prog(t, 47.6, 50); return { cp: [lerp(0.4, 0, u) + o, lerp(1.0, 1.4, u), lerp(3.4, 6.6, u)], look: [0, lerp(1.0, 1.25, u), -0.2], fov: 38 };
}
window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  const low = prog(t, LOW, LOW + 0.6) * (t < D2 ? 1 : 0), fin = t >= D2 ? 1 : 0, TOPR = D2 + 1.4;
  if (t < CARD) {
    heroAt(t); laughers.forEach((_, i) => laugherAt(i, t)); drawPoster(dayAt(t));
    const h = hourAt(t), sk = drawSky(h, t), nt = sk.nt, se = Math.max(0, sk.se);
    const az = lerp(-1.2, 1.2, clamp((h - 6) / 13)); key.position.set(Math.sin(az) * 14, 1.5 + se * 14, 6 + Math.cos(az) * 3); key.target.position.set(0, 0, 0);
    key.color.copy(hx('#ffb27a').lerp(hx('#fff4e2'), clamp(se * 1.6))); key.intensity = 2.4 * clamp(se * 3) * (1 - 0.7 * low);
    hemi.color.copy(sk.top).lerp(hx('#ffffff'), 0.35); hemi.groundColor.copy(hx('#3a3420')).lerp(hx('#0a0c12'), nt); hemi.intensity = lerp(0.75, 0.22, nt) * (1 - 0.3 * low);
    moonL.intensity = 0.35 * nt;
    const lampOn = clamp((h - 19.0) / 0.8); lampLights.forEach(l => l.intensity = 7 * lampOn); lampBulbs.forEach(m => m.color.copy(hx('#332a1e').lerp(hx('#ffe0a8'), lampOn)));
    spot.intensity = 26 * lampOn + 10 * fin; winMats.forEach(m => m.emissiveIntensity = 0.8 * nt);
    rim.intensity = 4 + 4 * nt + 4 * low + 12 * fin * (0.6 + 0.4 * pulse(t, TOPR, 0.6));
    groundM.roughness = lerp(0.9, 0.35, low); grass.material.roughness = lerp(0.95, 0.5, low);
    scene.fog.color.copy(sk.hor).lerp(hx('#05070d'), nt * 0.6); scene.fog.density = 0.016 + 0.02 * low;
    renderer.toneMappingExposure = lerp(1.25, 1.45, nt);
    const cam = camAt(t); const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.4) + 0.04 * pulse(t, TOPR, 0.3) + 0.008 * low; const kk = Math.floor(t * 60);
    ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix();
    camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
    bloom.strength = 0.5 + 0.35 * fin;
    composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
    rainOverlay(t, low * 0.9); birds(t, (1 - prog(t, 9, 12)) * (t < D1 ? 1 : 0)); for (const S of SHOTS) chalk(t, S.t0 + 0.02, S.t0 < D1 ? 1 : 0.7); chalk(t, 10.2, 1); chalk(t, D2, 1.2);
    vapor(t, nt * (t < 45.6 ? 1 : 0.6));
    sparks(t, fin * 1.3 + (t > D1 && t < LOW ? 0.35 : 0));
    hero.glowK = 0.45 + 0.4 * fin;
    drawSticks([hero, ...laughers], null, t);
    sweat(t, low + (t < D1 ? 0.6 : 0));
    const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${0.35 + 0.25 * nt + 0.2 * low})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H);
    if (low > 0) overlay('#0a1530', 0.18 * low);
    if (!CLEAN) {
      bubbles.forEach((b, i) => { if (b && laughers[i].root.visible) bubble(laughers[i], b, t); });
      const hy = TT ? 230 : 190; const pa = prog(t, 0.05, 0.35); const day = dayAt(t);
      pill(`DAY ${day}`, hy, day === 365, pa, (t > D1 && t < LOW ? 1 + 0.08 * pulse(t, shotAt(t).t0, 0.2) : 1) * (1 + 0.18 * pulse(t, D2, 0.35)), day >= 100 ? 360 : 330);
      text(`PULL-UPS EVERY DAY  ·  ${clockStr(hourAt(t))}`, W / 2, hy + 92, 30, 800, 'rgba(255,255,255,.85)', 6, pa);
      counter(t, prog(t, 0.2, 0.5) * (t < 46 ? 1 : 1 - prog(t, 46, 46.3)));
      const C = [[[['THEY CALLED HIM', '#fff', 84], ['SKINNY.', RED, 120]], 1.0, 5.8], [[["HE COULDN'T DO", '#fff', 80], ['ONE PULL-UP.', RED, 92]], 6.0, 9.7], [[['BUT HE TRIED.', '#fff', 92]], 10.0, 11.3], [[['ONE.', RED, 150]], 11.4, 11.9],
        [[['HE CAME', '#fff', 92], ['BACK.', RED, 92]], 12.1, 14.6], [[['AND', '#fff', 92], ['BACK.', RED, 92]], 14.8, 17.3], [[['THEY GOT', '#fff', 92], ['QUIET.', RED, 92]], 17.5, 20.0], [[['THEY', '#fff', 92], ['STARED.', RED, 92]], 20.2, 22.7],
        [[['DAY AFTER', '#fff', 92], ['DAY.', RED, 92]], 22.9, 25.4], [[['THEY', '#fff', 92], ['LEFT.', RED, 92]], 25.6, 28.1], [[['HE', '#fff', 92], ['STAYED.', RED, 92]], 28.3, 30.8], [[['NO CROWD.', '#fff', 92], ['NO EXCUSES.', RED, 92]], 31.0, 33.4],
        [[['JUST', '#fff', 92], ['REPS.', RED, 92]], 33.6, 35.9], [[['ALONE.', '#fff', 96]], 36.2, 39.8], [[['IN THE RAIN.', '#fff', 92]], 40.0, 42.4], [[['ONE', '#fff', 96], ['MORE.', RED, 96]], 42.5, 43.75],
        [[['SKINNY?', RED, 150]], 46.6, 49.9], [[['NOT', '#fff', 96], ['ANYMORE.', RED, 110]], 50.0, 52.3], [[["NOBODY'S", '#fff', 92], ['LAUGHING', RED, 96], ['NOW.', RED, 96]], 52.4, 55.9]];
      for (const [l, a, b] of C) bigCaption(l, a, b, t);
      bigCaption([['33.', RED, 170]], TOPR, 46.4, t, 430);
      if (!TT) text('EVERYONE QUITS. ONE STAYS.', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25) + 0.85 * pulse(t, D2, 0.3));
    for (const S of SHOTS.slice(3)) overlay('#fff', 0.22 * pulse(t, S.t0, 0.12));
    overlay('#ff2a3d', 0.22 * pulse(t, TOPR, 0.2) + 0.15 * pulse(t, 11.4, 0.2));
  }
  if (t >= CARD) { overlay('#000', 1); const a1 = easeOut(prog(t, CARD + 0.1, CARD + 0.5));
    text('They called him skinny.', W / 2, 860 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, CARD + 0.9, CARD + 1.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, CARD + 0.9, CARD + 1.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, CARD + 0.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('LET THEM', 1, 0); octx.fillText('LAUGH.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, CARD + 0.9, 0.3)); overlay('#000', prog(t, 59.2, 60)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - CARD) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
