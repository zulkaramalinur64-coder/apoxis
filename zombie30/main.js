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
// ================= WHO SURVIVES THE ZOMBIES? — Ego / Laziness / Motivation vs Discipline, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const V = 2.0;
const PANELS = [
  { name: 'EGO', sub: 'Runs for the camera.', col: '#b46bff', hex: 0xa05cff, glow: 'rgba(180,110,255,0.65)', x0: 0, outT: 8.75, stamp: 'INFECTED',
    sky: ['#1a0c30', '#6a2c90', '#e090c8'],
    v: t => t < 6.4 ? V : V * (1 - prog(t, 6.4, 6.8)), gap: t => t < 6.6 ? 3.0 : lerp(3.0, 0.35, ease(prog(t, 6.6, 8.6))) },
  { name: 'LAZINESS', sub: 'Rests when it should run.', col: '#ff9a1f', hex: 0xff8a10, glow: 'rgba(255,160,40,0.7)', x0: 2000, outT: 13.55, stamp: 'INFECTED',
    sky: ['#2a0e06', '#a8401a', '#ffc070'],
    v: t => t < 9.6 ? V * 0.9 : V * 0.9 * (1 - prog(t, 9.6, 10.3)), gap: t => t < 11.0 ? 3.0 : lerp(3.0, 0.35, ease(prog(t, 11.0, 13.4))) },
  { name: 'MOTIVATION', sub: 'Sprints. Then stops.', col: '#3aa8ff', hex: 0x2a9bff, glow: 'rgba(70,170,255,0.65)', x0: 4000, outT: 18.35, stamp: 'INFECTED',
    sky: ['#081838', '#2a5aa0', '#a8d0ff'],
    v: t => t < D1 ? V : t < 10 ? 3.0 : t < 14.6 ? lerp(3.0, 0, prog(t, 10, 14.6)) : 0,
    gap: t => t < D1 ? 3.0 : t < 10 ? lerp(3.0, 5.0, ease(prog(t, D1, 10))) : t < 14.6 ? lerp(5.0, 3.0, prog(t, 10, 14.6)) : lerp(3.0, 0.35, ease(prog(t, 15.2, 18.2))) },
];
const HERO = { name: 'DISCIPLINE', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 6000, outT: 99, sky: ['#12030a', '#8a1022', '#ff8050'],
  v: t => t < 24.75 ? V : 0, gap: t => t < 24.8 ? 2.6 : lerp(2.6, 0.9, ease(prog(t, 24.8, 25.6))) };
const ALL = [...PANELS, HERO];
const [EGO, LAZ, MOT] = PANELS;
const DT = 1 / 240, NS = Math.ceil(31 / DT);
ALL.forEach(P => { P.rx = new Float32Array(NS); P.ph = new Float32Array(NS); let x = P.x0 + 3, ph = 0;
  for (let k = 0; k < NS; k++) { const t = k * DT, v = P.v(t); x += v * DT; ph += v * DT * 4.2; P.rx[k] = x; P.ph[k] = ph; } });
const at = (arr, t) => { const f = clamp(t, 0, 30.9) / DT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NS - 1, i + 1)], u); };

// ---------- ruined city strips ----------
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x1a1418, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 7, bottom: -4, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
const fireL = new THREE.PointLight(0xff7a20, 0, 8, 1.6); scene.add(fireL);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(0.64, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.globalAlpha = 0.35; g.fillStyle = '#20121a'; g.beginPath(); g.ellipse(Math.random() * w, h * (0.2 + Math.random() * 0.25), 80 + Math.random() * 60, 18 + Math.random() * 12, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }); }
const asphalt = noiseTex('#2c2a2c', 24000, 0.22); asphalt.repeat.set(40, 2);
const crackTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a4440'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const r = Math.random(); g.fillStyle = r < 0.12 ? '#ffb060' : r < 0.6 ? '#1a1616' : '#2a2626'; g.fillRect(16 + x * 82, 16 + y * 31, 50, 20); } });
const carCols = [0x6a2a2a, 0x2a3a5a, 0x5a5a4a, 0x3a4a3a];
function makeStrip(P, idx) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]).lerp(new THREE.Color(P.sky[0]), 0.35);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 8), std(0xffffff, 0.85, 0, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(P.x0 + 30, 0, 0.5); road.receiveShadow = true; g.add(road);
  box(90, 0.14, 2.2, std(0x5a5450, 0.9), P.x0 + 30, 0.07, -2.4, g).receiveShadow = true;
  const bm = std(0xffffff, 0.95, 0, { map: crackTex, emissive: 0xffffff, emissiveMap: crackTex, emissiveIntensity: 0.25 });
  for (let i = 0; i < 14; i++) { const h = 5 + rnd(i + idx * 13) * 9, w = 4 + rnd(i + 5) * 3; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4), bm); b.position.set(P.x0 - 6 + i * 6.5, h / 2, -6.5); b.rotation.z = (rnd(i + 9) - 0.5) * 0.06; g.add(b); }
  P.fires = []; P.cars = [];
  for (let i = 0; i < 9; i++) { const cx = P.x0 + 4 + i * 6.5 + rnd(i + idx) * 2, cz = -1.3 + rnd(i + 3) * 0.3; const cg = new THREE.Group(); cg.position.set(cx, 0, cz); cg.rotation.y = (rnd(i + 4) - 0.5) * 0.5; cg.rotation.z = (rnd(i + 6) - 0.5) * 0.08; g.add(cg);
    const cm = std(carCols[i % 4], 0.6, 0.3); box(1.9, 0.45, 0.85, cm, 0, 0.38, 0, cg); box(1.0, 0.35, 0.78, cm, -0.1, 0.78, 0, cg); box(1.02, 0.25, 0.8, std(0x101418, 0.1, 0.8), -0.1, 0.8, 0, cg);
    for (const [wx, wz] of [[-0.6, 0.42], [0.6, 0.42], [-0.6, -0.42], [0.6, -0.42]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 12), std(0x111111, 0.9)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.17, wz); cg.add(w); }
    P.cars.push(cx);
    if (i % 3 === 1) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 10), std(0x3a2a20, 0.8)); f.position.set(cx + 1.6, 0.3, -1.9); g.add(f); P.fires.push([cx + 1.6, -1.9]); } }
}
ALL.forEach(makeStrip);

// ---------- helicopter (DISCIPLINE's way out) ----------
const heli = new THREE.Group(); HERO.g.add(heli);
{ const hbM = std(0x1b1e24, 0.35, 0.6), hoM = std(0xff2a3d, 0.5, 0.2, { emissive: 0xff1020, emissiveIntensity: 0.6 }), glM = std(0x1d3346, 0.08, 0.9, { emissive: 0x0f2a40, emissiveIntensity: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), hbM); body.scale.set(1.25, 0.62, 0.6); body.castShadow = true; heli.add(body);
  const band = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 6), hoM); band.scale.set(1.262, 0.13, 0.612); band.position.y = -0.1; heli.add(band);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), glM); gl.scale.set(0.62, 0.42, 0.52); gl.position.set(0.72, 0.12, 0); heli.add(gl);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 2.3, 10), hbM); boom.rotation.z = Math.PI / 2; boom.position.set(-2.1, 0.18, 0); heli.add(boom);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.06), hbM); fin.position.set(-3.15, 0.5, 0); fin.rotation.z = -0.35; heli.add(fin);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.32, 8), hbM); mast.position.set(0, 0.72, 0); heli.add(mast);
  const rot = new THREE.Group(); rot.position.set(0, 0.9, 0); heli.add(rot); heli.rot = rot;
  for (const a of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.03, 0.15), hbM); b.rotation.y = a; rot.add(b); }
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.01, 48), new THREE.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0.1, depthWrite: false })); disc.position.y = 0.9; heli.add(disc);
  for (const z of [-0.48, 0.48]) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 8), hbM); sk.rotation.z = Math.PI / 2; sk.position.set(0.1, -0.9, z); heli.add(sk); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a3d })); lamp.position.set(-3.3, 0.85, 0); heli.add(lamp);
  heli.scale.setScalar(0.85); }
const GRAB = 24.85, LAD = 1.9, DOOR = [-0.25, -0.55, 0.5], HZ = -0.5;
HERO.G = [at(HERO.rx, GRAB) + 0.1, 1.95];
function heliPos(t) { const d = t - GRAB; const bx = HERO.G[0] - DOOR[0] * 0.85, by = HERO.G[1] + LAD - DOOR[1] * 0.85;
  if (d < 0) return { x: bx, y: by + 0.05 * Math.sin(t * 3) + 1.5 * (1 - easeOut(prog(t, 22.6, 23.8))), tilt: -0.05 };
  return { x: bx + 1.4 * d * d, y: by + 1.5 * Math.pow(d, 1.5) + 0.05 * Math.sin(t * 3), tilt: lerp(-0.05, -0.18, ease(prog(d, 0, 1))) }; }
function placeHeli(t) { const h = heliPos(t); heli.position.set(h.x, h.y, HZ); heli.rotation.set(0, 0, h.tilt); heli.rot.rotation.y = t * 28; heli.updateMatrixWorld(true); }
const _door = new THREE.Vector3();
function ladderTop() { _door.set(...DOOR); heli.localToWorld(_door); return [_door.x, _door.y, 0]; }
function ladderBottom(t) { const T = ladderTop(); const sw = t > GRAB ? 0.12 * Math.sin((t - GRAB) * 5) : 0.04 * Math.sin(t * 4); return [T[0] - LAD * Math.sin(sw), T[1] - LAD * Math.cos(sw), 0]; }
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * q.w.distanceTo(camera.position));
function drawLadder(t) { const T = ladderTop(), B = ladderBottom(t); const a = scrW(...T), b = scrW(...B); const k = kAt(b); const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = 0.13 * k;
  octx.save(); octx.lineCap = 'round'; for (const pass of [0, 1]) { octx.strokeStyle = pass ? '#d8b27a' : DARK; octx.lineWidth = pass ? Math.max(2, 0.025 * k) : Math.max(5, 0.025 * k + 5);
    octx.beginPath(); for (const s of [-1, 1]) { octx.moveTo(a.x + nx * w * s, a.y + ny * w * s); octx.lineTo(b.x + nx * w * s, b.y + ny * w * s); }
    const n = Math.round(LAD / 0.25); for (let i = 1; i <= n; i++) { const f = i / n; const cx = lerp(a.x, b.x, f), cy = lerp(a.y, b.y, f); octx.moveTo(cx - nx * w, cy - ny * w); octx.lineTo(cx + nx * w, cy + ny * w); } octx.stroke(); } octx.restore(); }

// ---------- runners & zombies ----------
PANELS.forEach(P => { P.ch = makeChar(false); P.ch.glowCol = P.glow; P.ch.glowK = 0.45; setBulk(P.ch, 0.12); });
HERO.ch = makeChar(true); setBulk(HERO.ch, 0.35);
const NZ = 5; ALL.forEach((P, idx) => { P.zs = Array.from({ length: NZ }, (_, i) => { const c = makeChar(false); c.grey = 1; c.fat = i === 2 ? 0.3 : 0; setBulk(c, 0.05 + 0.1 * (i % 3)); c.zdx = [0, -0.55, 0.45, -1.0, 0.95][i]; c.zz = [0.1, -0.5, -0.35, 0.3, 0.25][i]; c.zph = rnd(i + idx * 7) * 6; return c; }); });
const ZOMB = (ph, k = 0) => { const p = gaitPose(ph, false); p.lean = 0.12; p.head = 0.25 + 0.1 * Math.sin(ph * 0.7 + k); p.headSide = 0.15 * Math.sin(ph * 0.5 + k);
  p.aL = [1.45 + 0.1 * Math.sin(ph + k), 0.15, 0.1, 0]; p.aR = [1.55 + 0.1 * Math.sin(ph * 1.1 + k), 0.1, 0.15, 0]; return p; };
const REACH = (t, k) => ({ lean: -0.1, head: -0.4, L: [0, 0, 0.1], R: [0, 0, 0.1], aL: [2.6 + 0.2 * Math.sin(t * 6 + k), 0.3, 0.2, 0], aR: [2.8 + 0.2 * Math.sin(t * 7 + k), 0.2, 0.2, 0] });
const SELFIE = (t) => ({ ...STAND, lean: -0.05, head: -0.3, aR: [2.3, 0.35, 0.6, 0], aL: [0.4, 1.0, 0.3, 0] });
const LIE_Z = { lean: 0, head: 0.1, L: [0.1, -0.2, 0.1], R: [0.4, -0.6, 0.1], aL: [2.6, 0.4, 1.4, 0], aR: [2.7, 0.3, 1.5, 0] };
const BENT = t => ({ lean: 0.85, head: -0.45 + 0.05 * Math.sin(t * 5), py: -0.05, L: [0.35, -0.55, 0.12], R: [0.25, -0.45, 0.12], aL: [0.9, 0.25, 0.15, 0], aR: [0.9, 0.25, 0.15, 0] });
const HANG = { lean: 0, head: -0.12, L: [0.25, -0.55, 0.06], R: [0.12, -0.75, 0.06], aL: [0, 2.92, 0, 0], aR: [0, 2.92, 0, 0] };
function runPose(ph, tired = 0) { const p = gaitPose(ph, true); p.lean = 0.2 + 0.15 * tired; p.head = -0.1 + 0.2 * tired; return p; }
const handsMid = ch => { const a = new THREE.Vector3(), b = new THREE.Vector3(); ch.root.updateMatrixWorld(true); ch.arms.L.hand.getWorldPosition(a); ch.arms.R.hand.getWorldPosition(b); return a.add(b).multiplyScalar(0.5); };
function placeAll(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.phoneOn = false; P.say = null; ch.zombie = false;
  const x = at(P.rx, t), ph = at(P.ph, t); const tt = Math.min(t, P.outT); const hx = at(P.rx, tt) - P.gap(tt);
  const d = t - P.outT;
  // horde
  P.zs.forEach((z, i) => { z.root.visible = true; const zx = (d > 0 ? hx + 0.35 * d : hx) + z.zdx; const zph = t * 3.2 + z.zph;
    if (P === HERO && t > GRAB) { const reach = REACH(t, i); applyPose(z, mixPose(ZOMB(zph, i), reach, ease(prog(t, GRAB, GRAB + 0.4)))); standAt(z, [Math.min(zx, HERO.G[0] - 0.2 + z.zdx * 0.5), 0.02, z.zz], [1, 0, 0]); return; }
    applyPose(z, ZOMB(zph, i)); standAt(z, [zx, 0.02, z.zz], [1, 0, 0]); });
  if (P === HERO) {
    if (t < 24.55) { applyPose(ch, runPose(ph)); standAt(ch, [x, 0.02, 0], [1, 0, 0]); return; }
    const u = prog(t, 24.55, GRAB); const pose = mixPose(runPose(ph), HANG, ease(u)); const sw = t > GRAB ? 0.35 * Math.sin((t - GRAB) * 7) * Math.exp(-(t - GRAB) * 1.2) : 0;
    pose.L = [pose.L[0] + sw, pose.L[1], pose.L[2]]; pose.R = [pose.R[0] - sw, pose.R[1], pose.R[2]]; if (t > 25.9) { pose.aR = [0.3 + 0.2 * Math.sin(t * 6), 2.2, 0.2, 0]; }
    applyPose(ch, pose); orient(ch, [1, 0, 0]); ch.root.position.set(0, 0, 0); const hm = handsMid(ch).clone(); const B = ladderBottom(t);
    const k = ease(prog(t, 24.6, GRAB)); ch.root.position.set(lerp(x, B[0] - hm.x, k), lerp(0.02 + 0.5 * Math.sin(Math.PI / 2 * u), B[1] - hm.y, k), 0); return; }
  if (d > 0.35) { // turned
    ch.grey = clamp((d - 0.35) / 0.4); ch.zombie = d > 0.6; const fx = at(P.rx, P.outT) + 0.35 * (d - 0.35);
    applyPose(ch, mixPose(STAND, ZOMB(t * 3.2), ease(prog(d, 0.35, 0.8)))); standAt(ch, [fx, 0.02, 0], [1, 0, 0]); return; }
  let pose = runPose(ph), fwd = [1, 0, 0];
  if (P === EGO && t > 6.4) { pose = mixPose(runPose(ph), SELFIE(t), ease(prog(t, 6.4, 6.8))); ch.phoneOn = t > 6.6; fwd = [-0.6, 0, 0.8]; if (t > 6.7) P.say = ['GOING LIVE!', '#e3c6ff', prog(t, 6.7, 6.85)]; }
  if (P === LAZ && t > 9.6) { const u = ease(prog(t, 10.0, 10.5)); if (t < 10.0) pose = runPose(ph, 0.5);
    if (t >= 10.0) { applyPose(ch, mixPose(STAND, LIE_Z, u)); const b = Math.PI / 2 * u; orient(ch, [Math.cos(b) * 0 + 1 - u, u, 0], [-u, 1 - u, 0]); ch.root.position.set(x, 0.02 + 0.12 * u, 0.3); if (t > 10.6) P.say = ['JUST 5 MINUTES...', '#ffd29a', prog(t, 10.6, 10.8)]; return; } }
  if (P === MOT && t > 13.8) { pose = mixPose(runPose(ph, 1), BENT(t), ease(prog(t, 13.8, 14.6))); if (t > 14.8) P.say = ["I'M DONE...", '#bfe2ff', prog(t, 14.8, 15.0)]; }
  if (P === MOT && t > 9 && t < 13.8) pose = runPose(ph, prog(t, 10, 13.8));
  applyPose(ch, pose); standAt(ch, [x, 0.02, 0], fwd);
}
function zEyes(list) { octx.save(); octx.fillStyle = '#9dff5a'; octx.shadowColor = '#7dff3a'; octx.shadowBlur = 12; for (const c of list) { if (!c.root.visible || (c.grey < 0.9)) continue;
  const q = scr(c.neck, 0.08, 0.19, 0); const k = kAt(q); for (const s of [-1, 1]) { octx.beginPath(); octx.arc(q.x + s * 0.045 * k + 0.03 * k, q.y, Math.max(2, 0.022 * k), 0, 7); octx.fill(); } } octx.restore(); }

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
  const m = Math.max(0, Math.round(at(P.rx, Math.min(t, P.outT)) - P.x0 - 3));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); const w = 330;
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
  text(P.say[0], clamp(q.x + 0.3 * k, 0, W - 420), clamp(q.y - 0.15 * k, OFFY + 170, OFFY + HH - 30), 32, 900, P.say[1], 3, P.say[2], 'left', 'rgba(0,0,0,.9)'); }
function embers(t, offY, hh, n = 18) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ph = (t * (0.25 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = offY + hh * (1 - ph);
  octx.globalAlpha = Math.sin(ph * Math.PI) * 0.6; octx.fillStyle = '#ff9a40'; octx.beginPath(); octx.arc(x + 20 * Math.sin(t + i), y, 2 + 2 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore(); }
function fires(P, t) { for (const [fx, fz] of P.fires) { const q = scrW(fx, 0.62, fz); const k = kAt(q); if (q.x < -100 || q.x > W + 100) continue; octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 4; j++) { const f = 1 + 0.25 * Math.sin(t * (9 + j) + j); octx.fillStyle = j % 2 ? 'rgba(255,190,60,.55)' : 'rgba(255,90,20,.55)'; octx.beginPath(); octx.ellipse(q.x + (j - 1.5) * 0.06 * k, q.y - 0.18 * k * f, 0.1 * k, 0.26 * k * f, 0, 0, 7); octx.fill(); } octx.restore(); } }

// ---------- render ----------
function setWorld(P) { ALL.forEach(Q => { const on = Q === P; Q.g.visible = on; Q.ch.root.visible = on; Q.zs.forEach(z => z.root.visible = on); });
  scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.02; key.color.copy(new THREE.Color(P.sky[2])); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); rim.color.setHex(P.hex); }
function lightFires(P, mx) { const f = P.fires.reduce((a, b) => Math.abs(b[0] - mx) < Math.abs(a[0] - mx) ? b : a, P.fires[0] || [mx - 99, 0]); fireL.position.set(f[0], 0.9, f[1] + 0.3); fireL.intensity = 6; }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); placeAll(P, t); const tt = Math.min(t, P.outT + 0.3); const mx = (at(P.rx, tt) + (at(P.rx, tt) - P.gap(tt))) / 2 + 0.3;
  key.position.set(mx - 6, 8, 6); key.target.position.set(mx, 0, 0); key.intensity = 1.8; rim.intensity = 6; rim.position.set(at(P.rx, t) - 0.4, 1.0, 1.2); lightFires(P, mx);
  ensureSize(hh); camera.fov = 26; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3) + 0.1 * pulse(t, P.outT, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(mx + (rnd(kk + i) - 0.5) * shk, 1.35 + (rnd(kk + i + 3) - 0.5) * shk, 5.4); camera.lookAt(mx, 0.6, 0);
  bloom.strength = 0.5; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  fires(P, t); drawSticks([P.ch, ...P.zs], null, t); zEyes([P.ch, ...P.zs]); embers(t, offY, hh, 10); drawSay(P);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = HERO; setWorld(P); placeHeli(t); placeAll(P, t); const rx = at(P.rx, t); const hp = new THREE.Vector3(); P.ch.root.getWorldPosition(hp);
  const m = lerp(rx - 0.9, HERO.G[0] - 0.4, ease(prog(t, 23.8, 24.8))); const up = ease(prog(t, 24.9, 26.4));
  key.position.set(m - 6, 8, 6); key.target.position.set(m, 0, 0); key.intensity = 1.8; rim.intensity = 10; rim.position.set(hp.x - 0.5, hp.y + 1.2, 1.3); lightFires(P, m);
  ensureSize(H); camera.fov = 46; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.05 * pulse(t, GRAB, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(m + 0.6 * up + (rnd(kk) - 0.5) * shk, 2.0 + 1.6 * up + (rnd(kk + 3) - 0.5) * shk, 8.6 + 0.8 * up); camera.lookAt(m + 0.6 * up, 2.1 + 1.4 * up, 0);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  P.ch.glowK = 0.75; fires(P, t); drawLadder(t); drawSticks([P.ch, ...P.zs], null, t); zEyes(P.zs); embers(t, 0, H, 26);
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0c0708'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => overlay(RED, 0.5 * pulse(t, P.outT, 0.2), panelY(i), PH));
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      const caps = [[0.4, 6.4, 'RUN. THEY ARE COMING.', '#fff'], [6.6, 8.6, 'EGO WENT LIVE.', '#d3a6ff'], [9.0, 10.8, 'THE ZOMBIES WATCHED.', '#d3a6ff'], [11.0, 13.4, 'LAZINESS TOOK A NAP.', '#ffb45a'], [13.7, 15.4, '...A LONG ONE.', '#ffb45a'],
        [15.6, 18.2, 'MOTIVATION RAN OUT.', '#8fcaff'], [18.5, 21.0, 'OF MOTIVATION.', '#8fcaff'], [21.2, 22.75, 'NOBODY SURVIVES...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190;
      pill('DISCIPLINE', hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 440);
      text('RAN EVERY MORNING. FOR THIS.', W / 2, hy + 95, 30, 800, 'rgba(255,255,255,.85)', 5, prog(t, D2 + 0.4, D2 + 0.7));
      bigCaption([['SAME PACE.', '#fff', 100]], 23.5, 24.45, t, 1380); bigCaption([['NO PANIC.', '#fff', 100]], 24.5, 25.4, t, 1380); bigCaption([['SURVIVED.', RED, 130]], 25.6, 26.95, t, 1380); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Ego went live.', W / 2, 720 - 20 * (1 - a1), 52, 700, '#f2f2f2', 1, a1);
    text('Laziness took a nap.', W / 2, 795 - 20 * (1 - a1), 52, 700, '#c4c6cc', 1, prog(t, 27.3, 27.6));
    text('Motivation ran out.', W / 2, 870 - 20 * (1 - a1), 52, 700, '#9a9ca2', 1, prog(t, 27.5, 27.8));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('TRAIN BEFORE', 1, 0); octx.fillText('YOU NEED IT.', 1, 116); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
