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

// ================= 100 PUSH-UPS A DAY — 30 s, three stacked panels =================
const DUR = 30;
const D1 = 5, D2 = 23;                       // music drops
const HEAD_H = 300, PH = 500, GAP = 10;      // header + panel geometry
const panelY = i => HEAD_H + i * (PH + GAP);
const SIT_SAD = { lean: 0.6, head: 0.55, py: -0.1, L: [1.5, -1.65, 0.15], R: [1.5, -1.65, 0.15], aL: [1.25, 0.35, 1.45, 0], aR: [1.25, 0.35, 1.45, 0] };
const PRONE = { lean: 0, head: -0.15, L: [0, 0, 0.1], R: [0, -0.15, 0.1], aL: [2.7, 0.4, 0.2, 0], aR: [2.7, 0.4, 0.3, 0] };
const SIT_PHONE = { lean: -0.12, head: 0.42, L: [1.5, -0.25, 0.1], R: [1.45, -0.4, 0.12], aL: [0.3, 0.3, 0.5, 0], aR: [0.55, 0.05, 2.0, 0] };

const PANELS = [
  { name: 'DISCIPLINE', sub: 'Shows up anyway.', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.65)', quitT: 1e9, quitDay: 0, excuse: '', rate: 1.45, x: 0 },
  { name: 'MOTIVATION', sub: 'Waits for the mood.', col: '#a65cff', hex: 0x9a4dff, glow: 'rgba(170,100,255,0.65)', quitT: 12.8, quitDay: 63, excuse: 'NOT IN THE MOOD', rate: 1.2, x: 40 },
  { name: 'HYPE', sub: 'Starts loud. Ends fast.', col: '#2fa8ff', hex: 0x1e9bff, glow: 'rgba(60,170,255,0.65)', quitT: 7.6, quitDay: 7, excuse: 'TOO TIRED', rate: 0.85, x: 80 },
];

function dayAt(t) {
  if (t < D1) return 1;
  if (t < 21) return Math.round(1 + 299 * Math.pow((t - D1) / 16, 2.2));
  if (t < D2) return Math.round(300 + 64 * prog(t, 21, 22.7));
  return 365;
}

// ---------- rooms ----------
const floorTex = noiseTex('#26262b', 16000, 0.12); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
const wallT = noiseTex('#1b1b20', 9000, 0.08); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(3, 1);
const hemi = new THREE.HemisphereLight(0xb8c0d8, 0x202026, 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); key.shadow.bias = -0.0005; scene.add(key, key.target);
function makeRoom(P) {
  const g = new THREE.Group(); g.position.x = P.x; scene.add(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), std(0xffffff, 0.92, 0, { map: floorTex })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), std(0xffffff, 0.95, 0, { map: wallT })); wall.position.set(0, 2, -1.3); wall.receiveShadow = true; g.add(wall);
  const neonM = new THREE.MeshBasicMaterial({ color: P.hex }); P.neonM = neonM;
  box(7, 0.045, 0.03, neonM, 0.3, 1.55, -1.27, g); box(7, 0.03, 0.03, neonM, 0.3, 0.12, -1.27, g);
  for (const nx of [-1.6, 2.2]) box(0.035, 1.43, 0.03, neonM, nx, 0.835, -1.27, g);
  const mat = box(2.1, 0.02, 0.75, std(new THREE.Color(P.hex).multiplyScalar(0.25).getHex(), 0.9), 0, 0.01, 0, g); mat.castShadow = false;
  // rack + dumbbells, kettlebell, plates
  const dark = std(0x2b2b31, 0.6, 0.3), metal = std(0x55565c, 0.35, 0.8);
  box(1.1, 0.06, 0.35, dark, 2.6, 0.45, -0.9, g); box(0.06, 0.45, 0.35, dark, 2.1, 0.225, -0.9, g); box(0.06, 0.45, 0.35, dark, 3.1, 0.225, -0.9, g);
  for (let i = 0; i < 4; i++) { const dx = 2.25 + i * 0.25; box(0.05, 0.13, 0.13, metal, dx - 0.06, 0.55, -0.9, g); box(0.05, 0.13, 0.13, metal, dx + 0.06, 0.55, -0.9, g); box(0.12, 0.03, 0.03, metal, dx, 0.55, -0.9, g); }
  const kb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), dark); kb.position.set(-1.7, 0.13, -0.5); kb.castShadow = true; g.add(kb);
  const rim = new THREE.PointLight(P.hex, 6, 6, 1.6); rim.position.set(0.4, 1.3, -0.9); g.add(rim); P.rim = rim;
  P.g = g;
}
PANELS.forEach(makeRoom);
const chars = PANELS.map((P, i) => { const ch = makeChar(i === 0); ch.glowCol = P.glow; ch.glowK = 0.45; P.ch = ch; return ch; });

// ---------- characters ----------
function pushupAt(ch, t, rate, ox, shake = 0, hold = -1) {
  let c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / rate); if (hold >= 0) c = hold;
  const p = mixPose(PUSH_TOP, PUSH_BOT, c); if (shake) { p.head += Math.sin(t * 47) * 0.05 * shake; p.aL[0] += Math.sin(t * 53) * 0.04 * shake; p.aR[0] += Math.sin(t * 59) * 0.04 * shake; }
  applyPose(ch, p); const a = lerp(0.2, 0.08, c); orient(ch, [Math.sin(a), -Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0]);
  pelvisAt(ch, [ox, lerp(0.36, 0.2, c), 0]);
}
function place(P, t) {
  const ch = P.ch; ch.tag = null; ch.phoneOn = false; ch.grey = 0; ch.root.visible = true; ch.root.quaternion.identity();
  const day = dayAt(t);
  if (P === PANELS[0]) {
    setBulk(ch, 0.9 * Math.pow(clamp((day - 1) / 364), 0.75));
    if (t < 19) { pushupAt(ch, t, P.rate, P.x); return; }
    // low point: slower, shaking, hold at the bottom, then push up
    const rate = lerp(1.45, 3.2, prog(t, 19, 21));
    if (t < 21.6) { pushupAt(ch, t, rate, P.x, prog(t, 19.5, 21)); return; }
    if (t < 22.5) { pushupAt(ch, t, rate, P.x, 1.6, lerp(0.7, 0.95, prog(t, 21.6, 22))); return; }
    pushupAt(ch, t, rate, P.x, 1.2, lerp(0.95, 0, ease(prog(t, 22.5, 22.78)))); return;
  }
  setBulk(ch, 0.1);
  if (t < P.quitT) { pushupAt(ch, t * 1.0 + P.x, P.rate, P.x); return; }
  const dt = t - P.quitT; ch.grey = clamp(dt / 0.6);
  if (dt < 2.6) { ch.tag = P.excuse; ch.tagCol = '#cfd2d8'; ch.tagA = prog(dt, 0.1, 0.3) * (1 - prog(dt, 2.2, 2.6)); }
  if (P.name === 'HYPE') { applyPose(ch, breathe(PRONE, t, 0.5)); orient(ch, [0, -1, 0], [1, 0, 0]); pelvisAt(ch, [P.x, 0.13, 0]); return; }
  applyPose(ch, breathe(SIT_PHONE, t, 0.6)); orient(ch, [0.35, 0, 1]); pelvisAt(ch, [P.x + 0.35, 0.15, 0.05]); ch.phoneOn = true;
}

// ---------- 2D panel overlays ----------
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), quit = t >= P.quitT, gq = clamp((t - P.quitT) / 0.6);
  // desaturate + darken when quit
  if (quit) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip();
    octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.45 * gq; octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = quit ? mixHex(P.col, '#5c5f66', gq) : P.col;
  // borders
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!quit) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  // label
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, 68, 900, col, 3, 1, 'left', quit ? null : P.col);
  text(P.sub, 46, y0 + 122, 28, 600, 'rgba(255,255,255,.72)', 1, 1, 'left');
  octx.restore();
  // streak counter
  const streak = quit ? P.quitDay : dayAt(t);
  octx.save(); octx.globalAlpha = appear; const pop = 1 + 0.12 * Math.exp(-((t * 6) % 1) * 4) * (t > D1 && !quit && t < D2 ? 1 : 0);
  text('STREAK', W - PADR, y0 + 52, 26, 800, quit ? '#6b6e75' : 'rgba(255,255,255,.8)', 6, 1, 'right');
  octx.translate(W - PADR, y0 + 135); octx.scale(pop, pop);
  text(String(streak), 0, 0, 112, 900, quit ? '#6b6e75' : '#fff', 1, 1, 'right', quit ? null : P.col);
  octx.restore();
  if (quit) { const sa = prog(t, P.quitT + 0.15, P.quitT + 0.35), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 95, y0 + 245); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-95, -36, 190, 72, 10); octx.stroke();
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText('QUIT', 3, 3); octx.restore(); }
}
// energy particles rising around an active stickman
function aura(P, t, k = 1) {
  const p = scr(P.ch.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 380, y = p.y + 40 - ph * 230;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.8; octx.fillStyle = P.col; octx.shadowColor = P.col; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore();
}
function sweat(P, t, k) {
  if (k <= 0) return; const hd = scr(P.ch.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 5; i++) { const ph = (t * 1.3 + i / 5) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff';
    octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 60, hd.y - 10 + ph * 90, 5, 8, 0, 0, 7); octx.fill(); }
  octx.restore();
}
function dayPill(label, y, red, alpha = 1, scale = 1) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); const w = 330;
  octx.fillStyle = 'rgba(6,6,8,.92)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -50, w, 100, 50); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 62px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}

// ---------- render passes ----------
function renderPanel(i, P, t, offY, hh, cam, full = false) {
  PANELS.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P; });
  const quit = t >= P.quitT, gq = clamp((t - P.quitT) / 0.6);
  P.neonM.color.setHex(P.hex).lerp(new THREE.Color(0x222226), gq);
  const low = i === 0 ? prog(t, 19, 21) * (1 - prog(t, 22.6, 22.78)) : 0;
  P.rim.intensity = (quit ? lerp(6, 0.3, gq) : 6) * (1 - 0.5 * low) + (full ? 8 : 0);
  scene.background.setHex(0x060608); scene.fog.color.setHex(P.hex).multiplyScalar(quit ? 0.02 : 0.07); scene.fog.density = 0.05;
  key.intensity = lerp(1.6, 0.9, low); key.position.set(P.x + 1.5, 4, 3); key.target.position.set(P.x, 0, 0);
  hemi.intensity = lerp(0.55, 0.3, low);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.05 * pulse(t, D2, 0.4) + 0.012 * low; const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = full ? 0.7 : 0.55;
  composer.render();
  octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  if (!quit || full) aura(P, t, full ? 1.4 : (i === 0 ? 1 + 0.6 * low : 0.8));
  drawSticks([P.ch], null, t);
  if (i === 0) sweat(P, t, low);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
const panelCam = P => ({ cp: [P.x + 0.12, 0.66, 3.0], look: [P.x + 0.28, 0.38, 0], fov: 26 });

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  PANELS.forEach(P => place(P, t));
  if (t >= 2.6 && t < D2) {
    // header glow
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, 2.8 + i * 0.15, 3.3 + i * 0.15)); if (ap <= 0) return;
      const off = lerp(W, 0, ap); octx.save(); octx.translate(off, 0); renderPanel(i, P, t, panelY(i), PH, panelCam(P)); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 3.1 + i * 0.15, 3.5 + i * 0.15); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    // quit flash on that panel
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.quitT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    if (!CLEAN) {
      const day = dayAt(t), pa = prog(t, 3.2, 3.6); const pop = t > D1 ? 1 + 0.05 * Math.exp(-((t * 6) % 1) * 5) : 1;
      dayPill(`DAY ${day}`, 190, false, pa, pop * (1 + 0.15 * pulse(t, D1, 0.35)));
      const caps = [[3.4, 7.5, '100 PUSH-UPS. EVERY DAY.', '#fff'], [7.9, 11.8, 'DAY 7. HYPE IS GONE.', '#7fc8ff'], [13.1, 17.6, 'DAY 63. MOTIVATION LEFT.', '#c49bff'], [19.2, 22.7, 'NOBODY IS WATCHING.', '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, 272, 34, 800, c, 5, prog(t, a, a + 0.25) * (1 - prog(t, b - 0.25, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 3.5, 4), 'center');
    }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    // full screen: the one who stayed
    const P = PANELS[0], ch = P.ch; const f = ease(prog(t, D2, D2 + 1.2));
    applyPose(ch, breathe(mixPose(STAND, FLEX, ease(prog(t, D2 + 0.1, D2 + 0.6))), t)); orient(ch, [0.25, 0, 1]); ch.root.position.set(P.x, 0, 0.1); setBulk(ch, 0.9); ch.glowK = 0.7;
    const cam = { cp: [P.x + lerp(1.4, 1.0, f), lerp(1.0, 1.1, f), lerp(3.6, 4.2, f)], look: [P.x, 0.78, 0], fov: 40 };
    renderPanel(0, P, t, 0, H, cam, true); ch.glowK = 0.45;
    if (!CLEAN) {
      dayPill('DAY 365', 300, true, prog(t, D2 + 0.15, D2 + 0.35), lerp(1.4, 1, easeOut(prog(t, D2 + 0.15, D2 + 0.5))));
      text('STREAK UNBROKEN.', W / 2, 400, 34, 800, 'rgba(255,255,255,.85)', 8, prog(t, D2 + 0.6, D2 + 0.9));
      text("He didn't feel like it either.", W / 2, 1330, 54, 800, '#fff', 1, prog(t, 24.4, 24.8) * (1 - prog(t, 26.6, 26.95)));
    }
    overlay('#fff', 0.9 * pulse(t, D2, 0.3));
  }
  // hook
  if (t < 3.0) { const a = 1 - prog(t, 2.6, 3.0); overlay('#000', a);
    text('3 people.', W / 2, 800, 84, 800, '#f2f2f2', 1, prog(t, 0.2, 0.45) * a);
    text('1 goal:', W / 2, 900, 84, 800, '#f2f2f2', 1, prog(t, 0.9, 1.15) * a);
    const sc = lerp(1.3, 1, easeOut(prog(t, 1.6, 1.9))); octx.save(); octx.translate(W / 2, 1030); octx.scale(sc, sc);
    text('100 PUSH-UPS A DAY.', 0, 0, 92, 900, '#ff2a3d', 2, prog(t, 1.6, 1.65) * a, 'center', 'rgba(255,42,61,1)'); octx.restore(); }
  // final card
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('Motivation starts it.', W / 2, 860 - 20 * (1 - a1), 64, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1000); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 92px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('DISCIPLINE', 1, 0); octx.fillText('FINISHES IT.', 1, 105); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
