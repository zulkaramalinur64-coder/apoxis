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
    const legS = (sd, col) => { add(limbPoly(P['p' + sd], P['k' + sd], (0.125 + 0.08 * b + 0.04 * fat) * k, (0.105 + 0.03 * b) * k, 0.06 * b * k, 0.35), col); add(limbPoly(P['k' + sd], P['f' + sd], (0.105 + 0.03 * b) * k, (0.09 + 0.01 * b) * k, 0.055 * b * k, 0.3), col); };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], (0.11 + 0.07 * b + 0.02 * fat) * k, (0.09 + 0.02 * b) * k, 0.13 * b * k, 0.55, 0.8), col); add(limbPoly(P['e' + sd], P['h' + sd], (0.1 + 0.06 * b) * k, (0.08 + 0.015 * b) * k, 0.06 * b * k, 0.2), col); if (b > 0.05) circ(P['s' + sd], (0.058 + 0.05 * b) * k, col); };
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2;
      const hs = Math.max(0.068 * k + 0.07 * b * k, sep + 0.02 * b * k), hw = 0.065 * k + 0.035 * b * k + 0.05 * fat * k;
      const pts = [];
      const curve = sg => { for (let i = 0; i <= 12; i++) { const tt = i / 12; let w = tt < 0.3 ? lerp(hs, hs * (1 + 0.04 * b), tt / 0.3) : lerp(hs * (1 + 0.04 * b), hw, Math.pow((tt - 0.3) / 0.7, 0.85)); w += fat * 0.09 * k * Math.exp(-Math.pow((tt - 0.68) / 0.25, 2)); const x = N.x - ux * len * tt, y = N.y - uy * len * tt; pts.push([x + sg * nx * w, y + sg * ny * w]); } };
      curve(1);
      for (let i = 1; i < 8; i++) { const f = Math.PI * i / 8; pts.push([Pv.x + nx * Math.cos(f) * hw - ux * Math.sin(f) * hw, Pv.y + ny * Math.cos(f) * hw - uy * Math.sin(f) * hw]); }
      const st = pts.length; curve(-1); const tail = pts.splice(st, 13).reverse(); pts.push(...tail);
      for (let i = 1; i < 8; i++) { const f = Math.PI - Math.PI * i / 8; pts.push([N.x + nx * Math.cos(f) * hs + ux * Math.sin(f) * hs * 0.45, N.y + ny * Math.cos(f) * hs + uy * Math.sin(f) * hs * 0.45]); }
      add(pts, col);
      if (b > 0.35 && sep > 0.08 * k) shapes.push({ line: [[N.x - nx * hs * 0.75 - ux * len * 0.28, N.y - ny * hs * 0.75 - uy * len * 0.28], [N.x - ux * len * 0.36, N.y - uy * len * 0.36], [N.x + nx * hs * 0.75 - ux * len * 0.28, N.y + ny * hs * 0.75 - uy * len * 0.28]], w: 0.012 * k });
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

// ================= ONE SWING AWAY — 30 s, three stacked mine tunnels =================
const DUR = 30, D1 = 5, D2 = 23;                 // music drops
const HEAD_H = 300, PH = 500, GAP = 10;
const panelY = i => HEAD_H + i * (PH + GAP);
const DX = 2.7, F0 = 0.25, CEIL = 1.8;           // diamond vein x, first rock face, tunnel height
const seq = (a, b, s) => { const r = []; for (let k = 0; a + k * s <= b + 1e-6; k++) r.push(+(a + k * s).toFixed(4)); return r; };

const PANELS = [
  { name: 'EGO', sub: 'Too proud to quit.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.65)', quitT: 1e9, x: 0,
    imp: [...seq(0.75, 18.75, 0.75), 20.0, 21.4, 23.0], depth: n => n >= 28 ? 100 : Math.round(99 * n / 27) },
  { name: 'MOTIVATION', sub: 'Fast start. No plan.', col: '#a65cff', hex: 0x9a4dff, glow: 'rgba(170,100,255,0.65)', quitT: 11.8, TC: 11.45, stamp: 'CRUSHED', excuse: 'BURNED OUT', x: 40,
    imp: [...seq(0.5, 4.5, 0.5), ...seq(5.0, 11.34, 1 / 3)], depth: n => Math.round(62 * n / 29) },
  { name: 'DISCIPLINE', sub: 'Steady. Until doubt.', col: '#2fa8ff', hex: 0x1e9bff, glow: 'rgba(60,170,255,0.65)', quitT: 16.45, stamp: 'QUIT', excuse: 'WHY BOTHER?', x: 80,
    imp: seq(1.0, 16.0, 1.0), depth: n => Math.round(99 * n / 16) },
];
const impCount = (P, t) => { let n = 0; for (const v of P.imp) if (v <= t) n++; return n; };
const lastImp = (P, t) => { let r = -1; for (const v of P.imp) if (v <= t) r = v; return r; };
const depthAt = (P, t) => P.depth(impCount(P, Math.min(t, P.quitT)));
const faceAt = (P, t) => F0 + (DX - F0) * depthAt(P, t) / 100 - 0.03;

function dayAt(t) {
  if (t < D1) return 1 + Math.floor(t / 2.5);
  if (t < 21) return Math.round(3 + 297 * Math.pow((t - D1) / 16, 2.0));
  if (t < D2) return Math.round(300 + 64 * prog(t, 21, 22.7));
  return 365;
}

// ---------- poses ----------
const STRIKE = { lean: 0.34, head: -0.08, py: -0.06, L: [0.38, -0.38, 0.12], R: [-0.32, -0.12, 0.12], aL: [1.05, 0.06, 0.12, 0], aR: [1.1, 0.06, 0.1, 0] };
const BACK = { lean: -0.12, head: 0.12, py: -0.02, L: [0.3, -0.22, 0.12], R: [-0.28, -0.08, 0.12], aL: [2.75, 0.06, 0.8, 0], aR: [2.85, 0.06, 0.75, 0] };
const SLUMP = { lean: 0.14, head: 0.5, py: -0.01, L: [0.05, -0.05, 0.1], R: [-0.05, 0, 0.1], aL: [0.12, 0.12, 0.2, 0], aR: [0.18, 0.08, 0.12, 0] };
const PRONE = { lean: 0, head: -0.2, L: [0.05, -0.2, 0.12], R: [-0.05, -0.4, 0.12], aL: [2.6, 0.5, 0.3, 0], aR: [2.9, 0.2, 0.2, 0] };
const RAISE = { lean: -0.06, head: -0.3, L: [0.14, 0, 0.14], R: [-0.1, 0, 0.14], aL: [0.2, 0.3, 0.35, 0], aR: [0.15, 2.85, 0, 0.1] };

// ---------- textures / materials ----------
const strataTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4b3d32'; g.fillRect(0, 0, w, h);
  const bands = ['#56463a', '#3f342c', '#5e4c3d', '#463a31', '#52433a', '#3a302a'];
  for (let i = 0; i < 9; i++) { g.fillStyle = bands[i % bands.length]; g.beginPath(); const y0 = i * 57 + Math.random() * 10;
    g.moveTo(0, y0); for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + Math.sin(x / 80 + i) * 6 + Math.random() * 4);
    g.lineTo(w, y0 + 40 + Math.random() * 12); for (let x = w; x >= 0; x -= 32) g.lineTo(x, y0 + 38 + Math.sin(x / 70 + i * 2) * 7); g.closePath(); g.fill(); }
  for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 9, v = 70 + Math.random() * 60;
    g.fillStyle = `rgba(${v + 15},${v + 5},${v - 8},${0.35 + Math.random() * 0.4})`; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + Math.random() * 0.6, rr = r * (0.6 + 0.4 * Math.random()); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  for (let i = 0; i < 14000; i++) { const v = Math.random() * 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
strataTex.wrapS = strataTex.wrapT = THREE.RepeatWrapping;
const rockTex = noiseTex('#3a312b', 16000, 0.14); rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping;
const texAt = (repX, repY, offX, offY) => { const t = strataTex.clone(); t.needsUpdate = true; t.repeat.set(repX, repY); t.offset.set(offX, offY); return t; };
const rockM = std(0xffffff, 0.95, 0, { map: rockTex });
const woodM = std(0xffffff, 0.85, 0, { map: woodTex });
const gemM = new THREE.MeshStandardMaterial({ color: 0xb8f8ff, emissive: 0x2fd2ff, emissiveIntensity: 1.25, roughness: 0.12, metalness: 0.05, flatShading: true });

const hemi = new THREE.HemisphereLight(0xc8c0b8, 0x1a1410, 0.4); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0e0, 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 25 }); key.shadow.bias = -0.0006; scene.add(key, key.target);

function gem(r, x, y, z, parent, sy = 1.5, rz = 0) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), gemM); m.scale.set(1, sy, 0.8); m.position.set(x, y, z); m.rotation.set(Math.random() * 0.6, Math.random() * 3, rz + (Math.random() - 0.5) * 0.7); m.castShadow = false; parent.add(m); return m; }

function makeMine(P) {
  const g = new THREE.Group(); g.position.x = P.x; scene.add(g); P.g = g;
  const ZB = -1.0, ZF = 0.45, DZ = ZF - ZB, ZC = (ZF + ZB) / 2;
  const slab = (x0, x1, y0, y1, zf = ZF) => { const w = x1 - x0, h = y1 - y0;
    const front = std(0xffffff, 0.95, 0, { map: texAt(w / 4, h / 4, x0 / 4, y0 / 4) });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, zf - ZB), [rockM, rockM, rockM, rockM, front, rockM]); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (zf + ZB) / 2); m.receiveShadow = true; m.castShadow = true; g.add(m); return m; };
  slab(-6, 9, -1.2, 0); slab(-6, 9, CEIL, CEIL + 1.6);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(15, CEIL + 0.2), std(0xffffff, 0.95, 0, { map: texAt(15 / 3, (CEIL + 0.2) / 3, 0, 0) })); back.position.set(1.5, CEIL / 2, ZB + 0.001); back.receiveShadow = true; g.add(back);
  // undug rock: world-anchored strata through texture offset
  P.blockTex = texAt(10 / 4, CEIL / 4, 0, 0);
  const block = new THREE.Mesh(new THREE.BoxGeometry(10, CEIL, DZ), [rockM, std(0x8a7a6a, 0.95, 0, { map: rockTex }), rockM, rockM, std(0xffffff, 0.95, 0, { map: P.blockTex }), rockM]);
  block.position.set(5, CEIL / 2, ZC); block.receiveShadow = true; block.castShadow = true; g.add(block); P.block = block;
  // neon lines trace the dug tunnel (progress)
  const neonM = new THREE.MeshBasicMaterial({ color: P.hex }); P.neonM = neonM; P.neon = [];
  for (const y of [0.012, CEIL - 0.012]) { const n = new THREE.Mesh(new THREE.BoxGeometry(1, 0.028, 0.03), neonM); n.position.set(0, y, ZF + 0.02); g.add(n); P.neon.push(n); }
  // support frames + lanterns (appear once that part is dug)
  P.frames = [];
  for (const fx of [-1.0, 0.45, 1.8]) {
    const fr = new THREE.Group(); fr.userData.x = fx; g.add(fr);
    box(0.09, CEIL, 0.09, woodM, fx - 0.25, CEIL / 2, -0.82, fr); box(0.09, CEIL, 0.09, woodM, fx + 0.25, CEIL / 2, -0.82, fr);
    box(0.62, 0.1, 0.12, woodM, fx, CEIL - 0.05, -0.82, fr);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.hex).lerp(new THREE.Color(0xffffff), 0.5) })); lamp.position.set(fx, CEIL - 0.24, -0.7); fr.add(lamp);
    const wire = box(0.008, 0.14, 0.008, std(0x111111), fx, CEIL - 0.14, -0.7, fr); wire.castShadow = false;
    const pl = new THREE.PointLight(P.hex, 2.2, 3.2, 1.5); pl.position.set(fx, CEIL - 0.3, -0.45); fr.add(pl); fr.userData.lamp = pl; fr.userData.bulb = lamp;
    P.frames.push(fr);
  }
  // rubble at the face
  P.rubble = [];
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + 0.04 * rnd(k + P.x), 0), std(0x6a5a4c, 0.9, 0, { flatShading: true })); r.position.set(0, 0.03, -0.3 + k * 0.22); r.castShadow = r.receiveShadow = true; g.add(r); P.rubble.push(r); }
  // a few boulders along the tunnel
  for (const [bx, bz, br] of [[-0.6, -0.75, 0.16], [0.9, -0.85, 0.12], [-1.15, 0.25, 0.1]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(br, 0), std(0x55483d, 0.9, 0, { flatShading: true })); b.position.set(bx, br * 0.6, bz); b.castShadow = b.receiveShadow = true; g.add(b); }
  // diamond vein, half embedded in the rock face (the viewer sees it, the miner doesn't)
  P.vein = new THREE.Group(); g.add(P.vein);
  const V = [[0.14, 0.35, 0.15], [0.3, 0.72, 0.12], [0.2, 1.08, 0.1], [0.48, 0.5, 0.13], [0.55, 0.95, 0.09], [0.72, 0.22, 0.11], [0.76, 1.3, 0.08], [0.38, 1.42, 0.07]];
  for (const [vx, vy, vr] of V) gem(vr, DX + vx, vy, ZF, P.vein, 1.5, 0);
  const gl = new THREE.PointLight(0x40d8ff, 2.4, 2.4, 1.4); gl.position.set(DX + 0.45, 0.8, ZF + 0.5); g.add(gl); P.gemLight = gl;
  // crystal cave behind the vein (revealed at the breakthrough, hero only)
  P.cave = new THREE.Group(); P.cave.visible = false; g.add(P.cave);
  for (let k = 0; k < 26; k++) { const cx = DX + 0.1 + rnd(k) * 2.6, side = k % 3;
    if (side === 0) gem(0.08 + 0.1 * rnd(k + 7), cx, 0.08, -0.9 + rnd(k + 3) * 1.2, P.cave, 2.2, (rnd(k + 9) - 0.5) * 0.6);
    else if (side === 1) gem(0.07 + 0.08 * rnd(k + 7), cx, 0.2 + rnd(k + 4) * 1.4, -0.92, P.cave, 1.8, (rnd(k + 9) - 0.5) * 1.2);
    else gem(0.06 + 0.07 * rnd(k + 7), cx, CEIL - 0.06, -0.7 + rnd(k + 3) * 0.9, P.cave, 2.0, Math.PI); }
  const cl = new THREE.PointLight(0x40d8ff, 0, 5, 1.2); cl.position.set(DX + 1.0, 1.0, 0.3); P.cave.add(cl); P.caveLight = cl;
}
PANELS.forEach(makeMine);
PANELS.forEach((P, i) => { const ch = makeChar(i === 0); ch.glowCol = P.glow; ch.glowK = 0.45; P.ch = ch; });

// ---------- pickaxe ----------
let GX = 0; const sw = (x, y, z) => scrW(GX + x, y, z);
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function pickWorld(ch, c, mode) {
  const face = ch.face || 1; ch.root.updateMatrixWorld(true);
  ch.arms.R.sho.getWorldPosition(_a); ch.arms.R.hand.getWorldPosition(_b);
  const al = Math.atan2(_b.y - _a.y, (_b.x - _a.x) * face);
  const be = mode === 'hang' ? -Math.PI / 2 - 0.4 : al + lerp(-0.5, 0.85, c);
  const dx = Math.cos(be) * face, dy = Math.sin(be), nx = -dy, ny = dx;
  const end = [_b.x + dx * 0.58, _b.y + dy * 0.58, _b.z];
  const tip = s => [end[0] + nx * 0.24 * s - dx * 0.07 * s * s, end[1] + ny * 0.24 * s - dy * 0.07 * s * s, end[2]];
  return { grip: [_b.x - dx * 0.1, _b.y - dy * 0.1, _b.z], end, dx, dy, nx, ny, tip };
}
const STEEL = '#c8ccd3', WOOD = '#9a6a40';
function drawPick(ch, pw) {
  const g0 = scrW(...pw.grip), g1 = scrW(...pw.end); const k = Math.hypot(g1.x - g0.x, g1.y - g0.y) / 0.68 || 1; const ol = Math.max(3, 0.022 * k);
  const grey = ch.grey; const wood = mixHex(WOOD, '#5a5d63', grey), steel = mixHex(STEEL, '#6e7279', grey);
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  // head: tapered crescent
  const L = [], R = []; for (let i = 0; i <= 16; i++) { const s = -1 + 2 * i / 16; const c = pw.tip(s), hw = 0.034 * (1 - Math.pow(Math.abs(s), 2.2)) + 0.004;
    const tx = pw.nx - 2 * 0.07 * s * pw.dx / 0.24, ty = pw.ny - 2 * 0.07 * s * pw.dy / 0.24, tl = Math.hypot(tx, ty); const ox = -ty / tl * hw, oy = tx / tl * hw;
    L.push(scrW(c[0] + ox, c[1] + oy, c[2])); R.push(scrW(c[0] - ox, c[1] - oy, c[2])); }
  const head = [...L, ...R.reverse()].map(p => [p.x, p.y]);
  octx.strokeStyle = DARK; octx.lineWidth = 0.05 * k + ol * 2; octx.beginPath(); octx.moveTo(g0.x, g0.y); octx.lineTo(g1.x, g1.y); octx.stroke();
  poly(head); octx.lineWidth = ol * 2; octx.fillStyle = DARK; octx.fill(); octx.stroke();
  octx.strokeStyle = wood; octx.lineWidth = 0.05 * k; octx.beginPath(); octx.moveTo(g0.x, g0.y); octx.lineTo(g1.x, g1.y); octx.stroke();
  poly(head); octx.fillStyle = steel; octx.fill();
  octx.restore();
}

// ---------- characters ----------
function swingC(P, t) {           // 0 = blade in the rock, 1 = full backswing
  const im = P.imp; const k = im.findIndex(v => v > t);
  if (k === -1) return 0;
  const t1 = im[k], t0 = k > 0 ? im[k - 1] : t1 - (im[1] - im[0]); const T = t1 - t0, ph = (t - t0) / T;
  const down = Math.min(0.17, T * 0.35) / T, hold = Math.min(0.1, T * 0.12) / T;
  if (ph < hold) return 0;
  if (ph < 1 - down) return ease(prog(ph, hold, 1 - down));
  return 1 - Math.pow(prog(ph, 1 - down, 1), 2);
}
let REACH = 1, TIPY = 0.5;
{ const ch = PANELS[0].ch; ch.face = 1; applyPose(ch, STRIKE); orient(ch, [1, 0, 0.12]); ch.root.position.set(0, 0, 0); const pw = pickWorld(ch, 0); const a = pw.tip(-1), b = pw.tip(1); const tp = a[0] > b[0] ? a : b; REACH = tp[0]; TIPY = tp[1]; }

const lowK = t => prog(t, 19, 20.2) * (1 - prog(t, 22.85, 23));
function place(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; ch.face = 1; P.pick = 'swing'; P.c = 0;
  P.F = faceAt(P, t); const px = P.F - REACH;
  setBulk(ch, P === PANELS[0] ? 0.25 + 0.35 * prog(t, 0, 22) : 0.12);
  if (t < P.quitT) {
    const c = swingC(P, t); P.c = c; const p = mixPose(STRIKE, BACK, c);
    if (P === PANELS[0]) { const s = lowK(t); if (s > 0) { p.head += Math.sin(t * 47) * 0.05 * s; p.aR[0] += Math.sin(t * 53) * 0.05 * s; p.aL[0] += Math.sin(t * 59) * 0.05 * s; p.lean += 0.1 * s; p.py -= 0.03 * s; } }
    applyPose(ch, p); orient(ch, [1, 0, 0.12]); ch.root.position.set(P.x + px, 0, 0); return;
  }
  const dt = t - P.quitT; ch.grey = clamp((dt - 0.2) / 0.6);
  if (P.name === 'MOTIVATION') {
    const f = ease(prog(dt, 0, 0.18)); applyPose(ch, mixPose(STRIKE, PRONE, f)); P.pick = 'floor';
    if (f < 1) { orient(ch, [1, 0, 0.12]); ch.root.position.set(P.x + px, 0, 0); }
    else { orient(ch, [0, -1, 0], [1, 0, 0]); pelvisAt(ch, [P.x + px + 0.05, 0.12, 0]); }
    return;
  }
  // DISCIPLINE: lowers the pick, doubts, turns around and walks away
  if (dt < 2.6) { ch.tag = P.excuse; ch.tagCol = '#cfd2d8'; ch.tagA = prog(dt, 0.25, 0.45) * (1 - prog(dt, 2.2, 2.6)); }
  if (dt < 1.0) { const f = ease(prog(dt, 0, 0.5)); P.c = 0; applyPose(ch, breathe(mixPose(STRIKE, SLUMP, f), t)); orient(ch, [1, 0, 0.12 + 0.5 * f]); ch.root.position.set(P.x + px, 0, 0); P.pick = f > 0.6 ? 'hang' : 'swing'; return; }
  const ft = ease(prog(dt, 1.0, 1.45)); P.pick = 'hang';
  const wx = px - Math.max(0, dt - 1.3) * 1.05;
  applyPose(ch, mixPose({ ...SLUMP }, gaitPose((dt - 1.3) * 7, false), prog(dt, 1.2, 1.5)));
  const ang = lerp(0.25, Math.PI - 0.25, ft); orient(ch, [Math.cos(ang), 0, Math.sin(ang)]); ch.face = ft > 0.5 ? -1 : 1;
  ch.root.position.set(P.x + wx, 0, 0);
}

// ---------- 2D effects ----------
function rockPoly(x, y, z, r, rot, seed, col, alpha = 1, grey = 0) {
  const pts = []; for (let i = 0; i < 7; i++) { const a = rot + i / 7 * Math.PI * 2, rr = r * (0.72 + 0.28 * rnd(seed + i)); pts.push(sw(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85, z)); }
  const c = sw(x, y, z), k = Math.hypot(pts[0].x - c.x, pts[0].y - c.y) / (r * 0.86) || 1; const ol = Math.max(2.5, 0.02 * k);
  const P2 = pts.map(p => [p.x, p.y]); octx.save(); octx.globalAlpha *= alpha; octx.lineJoin = 'round';
  poly(P2); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.stroke();
  const gr = octx.createLinearGradient(c.x - r * k, c.y - r * k, c.x + r * k, c.y + r * k); gr.addColorStop(0, mixHex(col, '#7a7d84', grey)); gr.addColorStop(1, mixHex('#2e2622', '#3a3c40', grey)); octx.fillStyle = gr; octx.fill();
  octx.strokeStyle = 'rgba(255,240,220,.18)'; octx.lineWidth = Math.max(1.5, 0.012 * k); octx.beginPath(); octx.moveTo(P2[0][0], P2[0][1]); octx.lineTo(c.x, c.y); octx.lineTo(P2[3][0], P2[3][1]); octx.stroke();
  octx.restore();
}
function impactFx(P, t) {
  const ti = lastImp(P, Math.min(t, P.quitT + 0.01)); if (ti < 0) return; const dt = t - ti; if (dt > 0.6 || dt < 0) return;
  const x0 = P.F + 0.02, y0 = TIPY, z = 0.1, seed = Math.round(ti * 37);
  octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const life = 0.12 + 0.14 * rnd(seed + i); if (dt > life) continue; const a = Math.PI * (0.55 + 0.9 * rnd(seed + i + 20)), sp = 1.6 + 2.2 * rnd(seed + i + 40);
    const p0 = sw(x0 + Math.cos(a) * sp * dt * 0.6, y0 + Math.sin(a) * sp * dt * 0.6, z), p1 = sw(x0 + Math.cos(a) * sp * (dt * 0.6 + 0.05), y0 + Math.sin(a) * sp * (dt * 0.6 + 0.05) - 2 * dt * dt, z);
    octx.globalAlpha = 1 - dt / life; octx.strokeStyle = '#ffd58a'; octx.shadowColor = '#ff9a3c'; octx.shadowBlur = 10; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(p0.x, p0.y); octx.lineTo(p1.x, p1.y); octx.stroke(); }
  octx.restore();
  for (let i = 0; i < 6; i++) { const vx = -(0.4 + 1.1 * rnd(seed + i + 60)), vy = 0.6 + 1.4 * rnd(seed + i + 80); const x = x0 + vx * dt, y = Math.max(0.03, y0 + vy * dt - 4.9 * dt * dt);
    rockPoly(x, y, 0.15, 0.025 + 0.03 * rnd(seed + i), dt * 8 * (rnd(seed + i) - 0.5), seed + i * 3, '#7a6656', 1 - prog(dt, 0.4, 0.6)); }
  // dust puff
  octx.save(); for (let i = 0; i < 4; i++) { const p = sw(x0 - 0.1 - dt * 0.4 * rnd(seed + i), y0 + (rnd(seed + i + 5) - 0.5) * 0.3 + dt * 0.2, 0.1); const r = (20 + 60 * dt) * (0.6 + rnd(seed + i + 2));
    octx.globalAlpha = 0.22 * (1 - dt / 0.6); octx.fillStyle = '#a8957f'; octx.beginPath(); octx.arc(p.x, p.y, r, 0, 7); octx.fill(); } octx.restore();
}
// MOTIVATION: ceiling cracks, then the collapse
const ROCKS = []; for (let i = 0; i < 24; i++) ROCKS.push({ dx: (rnd(i + 300) - 0.5) * 1.6, r: 0.09 + 0.15 * rnd(i + 330), seed: 400 + i * 9, d0: 0.03 * i + 0.05 * rnd(i + 350), spin: (rnd(i + 370) - 0.5) * 6, z: 0.15 + 0.2 * rnd(i + 380) });
ROCKS.forEach(R => { const h = 0.62 * Math.exp(-Math.pow((R.dx - 0.1) / 0.6, 2)); R.rest = Math.max(R.r * 0.8, h * (0.45 + 0.55 * rnd(R.seed)) + R.r * 0.4); });
ROCKS.sort((a, b) => a.rest - b.rest);
function collapseFx(P, t) {
  const cx = P.F - REACH + 0.15;
  if (t > 9.6 && t < P.TC + 0.1) {           // cracks + trickling dust
    const g = prog(t, 9.6, P.TC); octx.save(); octx.strokeStyle = 'rgba(10,8,6,.95)'; octx.lineCap = 'round';
    for (let b = 0; b < 5; b++) { let x = cx + (rnd(b + 500) - 0.5) * 1.0, y = CEIL; const p0 = sw(x, y, 0.45); octx.lineWidth = 4; octx.beginPath(); octx.moveTo(p0.x, p0.y);
      const n = Math.ceil(6 * g); for (let s = 0; s < n; s++) { x += (rnd(b * 10 + s + 520) - 0.5) * 0.22; y += 0.06; const p = sw(x, y, 0.45); octx.lineTo(p.x, p.y); } octx.stroke(); }
    octx.restore();
    for (let i = 0; i < 18; i++) { const ph = (t * (1.2 + rnd(i + 600)) + rnd(i + 610)) % 1; if (rnd(i + 620) > g * 1.2) continue; const p = sw(cx + (rnd(i + 630) - 0.5) * 1.2, CEIL - ph * CEIL, 0.2);
      octx.fillStyle = 'rgba(170,150,125,.7)'; octx.fillRect(p.x - 2, p.y - 2, 4, 4); }
  }
  if (t < P.TC) return;
  const grey = clamp((t - P.quitT - 0.2) / 0.6);
  // hole in the ceiling
  const hole = []; for (let i = 0; i <= 10; i++) { const x = cx - 0.75 + 1.5 * i / 10; hole.push(sw(x, CEIL - 0.02, 0.45)); }
  for (let i = 10; i >= 0; i--) { const x = cx - 0.75 + 1.5 * i / 10; hole.push(sw(x, CEIL + 0.18 + 0.2 * Math.sin(i * 1.3) * rnd(i + 700) * (1 - Math.abs(i - 5) / 6), 0.45)); }
  octx.save(); poly(hole.map(p => [p.x, p.y])); octx.fillStyle = '#050403'; octx.fill(); octx.restore();
  for (const R of ROCKS) { const dt = t - P.TC - R.d0; if (dt < 0) continue; const y0 = CEIL + 0.1; const tl = Math.sqrt(2 * (y0 - R.rest) / 9.8);
    let y = dt < tl ? y0 - 4.9 * dt * dt : R.rest + 0.07 * Math.abs(Math.sin((dt - tl) * 16)) * Math.exp(-(dt - tl) * 9);
    rockPoly(cx + R.dx, y, R.z, R.r, R.spin * Math.min(dt, tl), R.seed, '#6d5c4e', 1, grey); }
  // dust cloud
  const dd = t - P.quitT; if (dd > 0 && dd < 2.2) { octx.save(); for (let i = 0; i < 14; i++) { const p = sw(cx + (rnd(i + 800) - 0.5) * (1.0 + dd), 0.15 + rnd(i + 810) * 0.6 + dd * 0.15, 0.6); const r = (30 + 70 * dd) * (0.5 + rnd(i + 820));
      octx.globalAlpha = 0.28 * (1 - dd / 2.2); octx.fillStyle = mixHex('#a08a74', '#8a8a8a', grey); octx.beginPath(); octx.arc(p.x, p.y, r, 0, 7); octx.fill(); } octx.restore(); }
  if (!CLEAN && dd > 0 && dd < 2.8) { const p = sw(cx + 0.1, 1.05, 0.5); text(P.excuse, p.x, p.y, 30, 800, '#cfd2d8', 5, prog(dd, 0.35, 0.55) * (1 - prog(dd, 2.4, 2.8))); }
}
// EGO low point: blue light leaking through the last layer
function leakFx(P, t) {
  const g = prog(t, 20.2, 22.9); if (g <= 0) return; octx.save(); octx.globalCompositeOperation = 'lighter'; octx.strokeStyle = '#7fe8ff'; octx.shadowColor = '#3fd0ff'; octx.shadowBlur = 16; octx.lineCap = 'round';
  for (let b = 0; b < 6; b++) { let x = P.F + 0.03, y = 0.25 + b * 0.22; const p0 = sw(x, y, 0.46); octx.globalAlpha = 0.5 + 0.5 * g; octx.lineWidth = 2.5; octx.beginPath(); octx.moveTo(p0.x, p0.y);
    const n = Math.ceil(5 * g * (0.5 + rnd(b + 900))); for (let s = 0; s < n; s++) { x += 0.02 + 0.05 * rnd(b * 7 + s + 910); y += (rnd(b * 7 + s + 930) - 0.5) * 0.16; const p = sw(x, y, 0.46); octx.lineTo(p.x, p.y); } octx.stroke(); }
  octx.restore();
}
function shardsFx(t) {   // breakthrough: rock face bursts toward the camera
  const dt = t - D2; if (dt < 0 || dt > 1.4) return;
  for (let i = 0; i < 22; i++) { const vx = (rnd(i + 1000) - 0.35) * 2.4, vy = 0.4 + 2.2 * rnd(i + 1010), vz = 1.0 + 1.5 * rnd(i + 1020);
    const x = DX + 0.05 + vx * dt, y = Math.max(0.04, 0.2 + rnd(i + 1030) * 1.3 + vy * dt - 4.9 * dt * dt), z = Math.min(0.4, 0.3 + vz * dt * 0.6);
    rockPoly(x, y, z, 0.04 + 0.06 * rnd(i + 1040), dt * 7 * (rnd(i + 1050) - 0.5), 1100 + i * 7, '#7a6656', 1 - prog(dt, 1.0, 1.4)); }
}
function bigGem(x, y, s, a) {    // 2D diamond held up by the winner
  if (a <= 0) return; octx.save(); octx.globalAlpha = a; octx.translate(x, y); octx.scale(s, s);
  const g = octx.createRadialGradient(0, 0, 0, 0, 0, 120); g.addColorStop(0, 'rgba(90,220,255,.55)'); g.addColorStop(1, 'rgba(90,220,255,0)'); octx.fillStyle = g; octx.fillRect(-120, -120, 240, 240);
  const top = -30, mid = -8, bot = 44, w = 40;
  const out = [[-w, mid], [-w * 0.55, top], [w * 0.55, top], [w, mid], [0, bot]];
  octx.lineJoin = 'round'; poly(out); octx.strokeStyle = DARK; octx.lineWidth = 10; octx.stroke(); octx.fillStyle = '#9ff0ff'; octx.fill();
  octx.fillStyle = '#d9fbff'; poly([[-w * 0.55, top], [0, top], [-w * 0.25, mid]]); octx.fill(); poly([[0, top], [w * 0.55, top], [w * 0.25, mid]]); octx.fillStyle = '#c2f6ff'; octx.fill();
  octx.fillStyle = '#5fd6f5'; poly([[-w, mid], [-w * 0.25, mid], [0, bot]]); octx.fill(); octx.fillStyle = '#3cbfe8'; poly([[w, mid], [w * 0.25, mid], [0, bot]]); octx.fill();
  octx.strokeStyle = 'rgba(10,12,16,.55)'; octx.lineWidth = 2.5; octx.beginPath(); octx.moveTo(-w, mid); octx.lineTo(w, mid); octx.moveTo(-w * 0.25, mid); octx.lineTo(0, bot); octx.lineTo(w * 0.25, mid); octx.stroke();
  octx.restore();
}
function sparkles(x, y, R, t, n = 10) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ph = (t * (0.7 + rnd(i + 1200)) + rnd(i + 1210)) % 1, s = Math.sin(ph * Math.PI);
  const px = x + (rnd(i + 1220) - 0.5) * R * 2, py = y + (rnd(i + 1230) - 0.5) * R * 2, L = 6 + 16 * s; octx.globalAlpha = s; octx.strokeStyle = '#e8fdff'; octx.lineWidth = 2.5; octx.shadowColor = '#5fe0ff'; octx.shadowBlur = 12;
  octx.beginPath(); octx.moveTo(px - L, py); octx.lineTo(px + L, py); octx.moveTo(px, py - L); octx.lineTo(px, py + L); octx.stroke(); } octx.restore(); }
function sweat(P, t, k) {
  if (k <= 0) return; const hd = scr(P.ch.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 5; i++) { const ph = (t * 1.3 + i / 5) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff';
    octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 50, hd.y - 8 + ph * 70, 4, 7, 0, 0, 7); octx.fill(); }
  octx.restore();
}
function aura(P, t, k = 1) {
  const p = scr(P.ch.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 300, y = p.y + 40 - ph * 200;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.7; octx.fillStyle = P.col; octx.shadowColor = P.col; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.2 + 2.2 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore();
}

// ---------- panel overlays ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), quit = t >= P.quitT + 0.2, gq = clamp((t - P.quitT - 0.2) / 0.6);
  if (quit) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip();
    octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq; octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = quit ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!quit) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 62, 64, 900, col, 3, 1, 'left', quit ? null : P.col);
  text(P.sub, 46, y0 + 114, 27, 600, 'rgba(255,255,255,.75)', 1, 1, 'left');
  octx.restore();
  const d = depthAt(P, t), ti = lastImp(P, t);
  octx.save(); octx.globalAlpha = appear; const pop = 1 + 0.14 * (ti > 0 && t < P.quitT ? pulse(t, ti, 0.08) : 0);
  text('DEPTH', W - PADR, y0 + 48, 24, 800, quit ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  octx.translate(W - PADR, y0 + 118); octx.scale(pop, pop);
  text(`${d}m`, 0, 0, 92, 900, quit ? '#6b6e75' : '#fff', 1, 1, 'right', quit ? null : P.col);
  octx.restore();
  if (t >= P.quitT && P.stamp) { const sa = prog(t, P.quitT + 0.35, P.quitT + 0.55), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 115, y0 + 290); octx.rotate(-0.14); octx.scale(ss, ss);
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; const tw = octx.measureText(P.stamp).width + 50;
    octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-tw / 2, -36, tw, 72, 10); octx.stroke();
    octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function pill(label, y, red, alpha = 1, scale = 1, w = 330) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.92)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -50, w, 100, 50); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 62px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}

// ---------- render passes ----------
function setupMine(P, t, full) {
  const quit = t >= P.quitT + 0.2, gq = clamp((t - P.quitT - 0.2) / 0.6);
  const F = full ? DX + 2.9 : P.F;
  P.block.position.x = F + 5; P.blockTex.offset.x = F / 4;
  const L = F + 6; P.neon.forEach(n => { n.scale.x = L; n.position.x = -6 + L / 2; });
  P.neonM.color.setHex(P.hex).lerp(new THREE.Color(0x222226), gq);
  P.frames.forEach(f => { f.visible = f.userData.x + 0.3 < F; f.userData.lamp.intensity = quit ? lerp(2.2, 0.4, gq) : 2.2; });
  P.rubble.forEach((r, k) => { r.position.x = F - 0.08 - 0.1 * k; r.visible = !full; });
  P.vein.visible = !full; P.cave.visible = full;
  P.gemLight.intensity = full ? 4 : 2.4; P.caveLight.intensity = full ? 3 * ease(prog(t, D2, D2 + 0.5)) : 0;
  const s = 1 + 0.06 * Math.sin(t * 3 + P.x);
  P.vein.children.forEach((m, k) => m.scale.set(s, 1.5 * s, 0.8 * s));
}
function renderPanel(i, P, t, offY, hh, cam, full = false) {
  PANELS.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P; }); GX = P.x;
  setupMine(P, t, full);
  const low = i === 0 ? lowK(t) : 0;
  scene.background.setHex(0x050404); scene.fog.color.setHex(P.hex).multiplyScalar(t >= P.quitT ? 0.015 : 0.05); scene.fog.density = full ? 0.02 : 0.025;
  key.intensity = lerp(1.5, 0.95, low); key.position.set(P.x - 1.5, 5, 6); key.target.position.set(P.x + 1.3, 0.5, 0);
  hemi.intensity = lerp(0.42, 0.28, low);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.06 * pulse(t, D2, 0.45) + 0.01 * low + (P.TC ? 0.08 * pulse(t, P.quitT, 0.35) + 0.012 * prog(t, 10.4, P.TC) * (t < P.quitT + 1 ? 1 : 0) : 0);
  const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = full ? 0.75 : 0.55;
  composer.render();
  octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  const ch = P.ch;
  if (t < P.quitT || full) aura(P, t, full ? 1.3 : (i === 0 ? 0.9 + 0.6 * low : 0.7));
  if (!full) impactFx(P, t);
  if (P.pick === 'floor') { const pw = { grip: [P.x + P.F - REACH + 0.7, 0.05, 0.3], end: [P.x + P.F - REACH + 1.3, 0.08, 0.3], dx: 1, dy: 0.05, nx: 0, ny: 1 }; pw.tip = s => [pw.end[0] - 0.07 * s * s, pw.end[1] + 0.24 * s * 0.7 + 0.1, 0.3]; drawPick(ch, pw); }
  else if (!full || t < D2 + 0.5) drawPick(ch, pickWorld(ch, P.c, P.pick));
  drawSticks([ch], null, t);
  if (full && t >= D2 + 0.5) { const pw = pickWorld(ch, 0, 'hang'); }
  if (P.TC) collapseFx(P, t);
  if (i === 0 && !full) { sweat(P, t, low); leakFx(P, t); }
  if (!full && t < D2 + 0.1) sparkles(sw(DX + 0.42, 0.8, 0.45).x, sw(DX + 0.42, 0.8, 0.45).y, 70, t + i, 5);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
const panelCam = P => ({ cp: [P.x + 1.25, 1.0, 10], look: [P.x + 1.25, 1.0, 0], fov: 13.5 });

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  PANELS.forEach(P => place(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return;
      octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH, panelCam(P)); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.55 * pulse(t, P.quitT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    if (!CLEAN) {
      const pa = prog(t, 0.3, 0.6); const pop = t > D1 ? 1 + 0.05 * Math.exp(-((t * 6) % 1) * 5) : 1;
      pill(`DAY ${dayAt(t)}`, 190, false, pa, pop * (1 + 0.15 * pulse(t, D1, 0.35)));
      const caps = [[0.5, 4.8, 'DIG UNTIL YOU HIT DIAMONDS.', '#fff'], [12.2, 16.3, 'MOTIVATION WENT TOO FAST.', '#c49bff'], [16.8, 19.1, 'DISCIPLINE QUIT 1 METER AWAY.', '#7fc8ff'], [19.3, 22.75, "EGO WON'T LET HIM QUIT.", '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 272, 34, 800, c, 4, prog(t, a, a + 0.25) * (1 - prog(t, b - 0.25, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    const P = PANELS[0], ch = P.ch; P.F = DX - 0.03; const px = DX - 0.03 - REACH; const f = ease(prog(t, D2, D2 + 3.5));
    const r = ease(prog(t, D2 + 0.45, D2 + 1.0));
    if (t < D2 + 0.45) { const p = mixPose(STRIKE, STRIKE, 0); p.lean += 0.05 * Math.sin(t * 40) * pulse(t, D2, 0.2); applyPose(ch, p); orient(ch, [1, 0, 0.12]); P.c = 0; P.pick = 'swing'; }
    else { applyPose(ch, breathe(mixPose(STRIKE, RAISE, r), t)); const ang = lerp(0.12, 1.0, r); orient(ch, [Math.cos(ang), 0, Math.sin(ang)]); }
    ch.root.position.set(px + 0.25 * r, 0, 0); setBulk(ch, 0.6); ch.glowK = 0.7; ch.grey = 0; ch.tag = null;
    const cam = { cp: [P.x + DX + lerp(0.9, 0.5, f), lerp(1.0, 1.0, f), lerp(6.2, 5.2, f)], look: [P.x + DX - 0.25, 0.95, 0], fov: 40 };
    renderPanel(0, P, t, 0, H, cam, true); ch.glowK = 0.45;
    octx.save(); HH = H; OFFY = 0; shardsFx(t);
    if (t >= D2 + 0.45) { const h = scr(ch.arms.R.hand); const ga = prog(t, D2 + 0.5, D2 + 0.8); bigGem(h.x, h.y - 50, lerp(0.5, 1.6, easeOut(ga)), ga); sparkles(h.x, h.y - 50, 110, t, 8); }
    sparkles(W * 0.72, H * 0.55, 260, t * 0.8, 14); octx.restore();
    if (!CLEAN) {
      pill('100m', 300, true, prog(t, D2 + 0.15, D2 + 0.35), lerp(1.4, 1, easeOut(prog(t, D2 + 0.15, D2 + 0.5))), 300);
      text('DIAMONDS.', W / 2, 400, 34, 800, 'rgba(255,255,255,.88)', 10, prog(t, D2 + 0.6, D2 + 0.9));
      text('Too proud to stop.', W / 2, 500, 58, 800, '#fff', 1, prog(t, 24.4, 24.8) * (1 - prog(t, 26.6, 26.95)));
    }
    overlay('#bff4ff', 0.85 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('The diamonds were', W / 2, 800 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    text('one swing away.', W / 2, 880 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('KEEP', 1, 0); octx.fillText('SWINGING.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
