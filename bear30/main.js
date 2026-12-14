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
let HH = H, OFFY = 0, WW = W, OFFX = 0; const _v = new THREE.Vector3(), _f = new THREE.Vector3();
function scrW(x, y, z) { _v.set(x, y, z); const w = _v.clone(); _v.project(camera); return { x: OFFX + (_v.x + 1) / 2 * WW, y: OFFY + (1 - _v.y) / 2 * HH, z: _v.z, w }; }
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

// ================= THE BEAR — 30 s, three vertical columns, three trees =================
const DUR = 30, D1 = 5, D2 = 23;
const HEAD_H = 330, COL_Y = 330, COL_H = 1500, MARG = 10, CGAP = 8;
const CW = (W - 2 * MARG - 2 * CGAP) / 3;
const colX = i => MARG + i * (CW + CGAP);
const TOP = 30;                                   // tree height (m)
const TRX = 0, CLX = -0.34;                       // trunk x, climber pelvis x
const PURPLE = '#a65cff';

const PANELS = [
  { name: 'MOTIVATION', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.65)', quitT: 1e9, x: 0 },
  { name: 'EGO', col: '#ffb020', hex: 0xffa010, glow: 'rgba(255,176,32,0.6)', quitT: 11.4, stamp: 'EATEN', excuse: 'LOOKED DOWN', x: 40 },
  { name: 'DISCIPLINE', col: '#2fa8ff', hex: 0x1e9bff, glow: 'rgba(60,170,255,0.65)', quitT: 18.4, stamp: 'BROKEN', excuse: 'TOO SLOW', x: 80 },
];
const [PD, PM, PE, PH_] = PANELS;     // PD = hero (wins), PM = eaten, PE = thrown

function heightAt(P, t) {
  if (P === PD) { if (t < 19) return 25 * Math.pow(t / 19, 1.2); return 25 + 5 * Math.pow(prog(t, 19, 22.8), 1.15); }
  const hd = 25 * Math.pow(Math.min(t, 19) / 19, 1.2), k = ease(prog(t, 3, 7));   // everyone starts in lockstep
  if (P === PM) return lerp(hd, 14 * Math.pow(Math.min(t, 10) / 10, 0.85), k);
  return lerp(hd, 16 * Math.min(t, 16.4) / 16.4, k);
}
const maxH = (P, t) => Math.round(heightAt(P, Math.min(t, P.quitT)));
const THROW = 16.8, LAND = 18.4, EATT = 11.4;
function throwPos(t) { const dt = t - THROW; return { x: CLX + 0.22 * dt, y: Math.max(0.18, 16.55 + 1.2 * dt - 7.0 * dt * dt) }; }

// ---------- poses ----------
const ARM_UP = [2.75, 0.12, 0.25, 0], ARM_LOW = [1.25, 0.12, 1.35, 0], LEG_HI = [1.45, -1.95, 0.16], LEG_LO = [0.35, -0.5, 0.16];
const CLIMB_A = { lean: 0.12, head: -0.35, aL: ARM_UP, aR: ARM_LOW, L: LEG_LO, R: LEG_HI };
const CLIMB_B = { lean: 0.12, head: -0.35, aL: ARM_LOW, aR: ARM_UP, L: LEG_HI, R: LEG_LO };
const HANG = { lean: 0.02, head: -0.25, aL: [3.0, 0.15, 0.05, 0], aR: [3.05, 0.15, 0.05, 0], L: [0.25, -0.35, 0.12], R: [-0.1, -0.2, 0.12] };
const FLAIL = { lean: -0.1, head: 0.3, aL: [2.6, 0.9, 0.6, 0], aR: [2.4, 1.1, 0.4, 0], L: [0.9, -1.2, 0.3], R: [0.2, -0.5, 0.3] };
const PERCH = { lean: 0.08, head: 0.25, py: 0, L: [1.4, -1.3, 0.15], R: [1.35, -1.1, 0.18], aL: [0.4, 0.2, 0.5, 0], aR: [0.5, 0.25, 0.6, 0] };
const TAUNT = { lean: -0.08, head: 0.4, L: [0.35, -0.6, 0.2], R: [0.05, -0.25, 0.2], aR: [0.25, 2.7, 0, 0.3], aL: [0.6, 1.4, 0.7, 0] };
const TOPV = { lean: -0.05, head: -0.3, L: [0.1, 0, 0.16], R: [-0.08, 0, 0.16], aL: [0.25, 2.6, 0, 0.2], aR: [0.25, 2.6, 0, 0.2] };

// ---------- textures ----------
const barkTex = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#3b2a1f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, l = 30 + Math.random() * 120, v = Math.random() < 0.5 ? 'rgba(20,12,8,.55)' : 'rgba(110,84,62,.35)'; g.strokeStyle = v; g.lineWidth = 2 + Math.random() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 10, y + l); g.stroke(); } });
barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping; barkTex.repeat.set(2, 8);
const SKY0 = -10, SKY1 = 60;
const skyTex = canvasTex(64, 1024, (g, w, h) => {
  const yy = m => h - (m - SKY0) / (SKY1 - SKY0) * h; const gr = g.createLinearGradient(0, h, 0, 0);
  const st = [[-10, '#06080c'], [4, '#0b1322'], [14, '#111a3a'], [22, '#2a1d4d'], [28, '#6e2440'], [33, '#d8553a'], [37, '#ff9a4a'], [44, '#ffc98a'], [60, '#8fb6e0']];
  for (const [m, c] of st) gr.addColorStop(clamp((m - SKY0) / (SKY1 - SKY0)), c); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const starTex = canvasTex(512, 1024, (g, w, h) => { for (let i = 0; i < 700; i++) { const y = Math.random() * h * 0.62 + h * 0.3; const a = Math.random() * 0.9 * (1 - clamp((h * 0.55 - y) / (h * 0.25)) * 0.9); g.fillStyle = `rgba(255,255,255,${a})`; const r = Math.random() < 0.08 ? 2.2 : 1.1; g.fillRect(Math.random() * w, y, r, r); } });
const pineTex = (seed, col) => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = col; let x = -20, k = 0;
  while (x < w + 40) { const tw = 40 + 60 * rnd(seed + k), th = h * (0.45 + 0.5 * rnd(seed + k + 50)); g.beginPath(); g.moveTo(x, h); const tiers = 6;
    for (let i = 0; i < tiers; i++) { const yb = h - th * i / tiers, yt = h - th * (i + 1.4) / tiers, ww = tw * (1 - i / tiers * 0.8); g.lineTo(x - ww / 2, yb); g.lineTo(x, yt); g.lineTo(x + ww / 2, yb); }
    g.lineTo(x, h); g.fill(); g.fillRect(x - 3, h - th * 0.2, 6, th * 0.2); x += tw * 0.55; k++; } });

const leafM = std(0x1d4a26, 0.9, 0, { flatShading: true }), leafM2 = std(0x2b5e2e, 0.9, 0, { flatShading: true });
const trunkM = std(0xffffff, 0.95, 0, { map: barkTex, flatShading: true });
const branchM = std(0x3a2a1e, 0.9, 0, { flatShading: true }), dryM = std(0x6b5a4a, 0.95, 0, { flatShading: true });

const hemi = new THREE.HemisphereLight(0x9fb0d8, 0x141a12, 0.55); scene.add(hemi);
const moon = new THREE.DirectionalLight(0xb0c4ff, 1.3); moon.castShadow = true; moon.shadow.mapSize.set(1024, 2048);
Object.assign(moon.shadow.camera, { left: -3, right: 3, top: 6, bottom: -6, near: 0.5, far: 40 }); moon.shadow.bias = -0.0008; scene.add(moon, moon.target);
const sunL = new THREE.DirectionalLight(0xffa060, 0); scene.add(sunL, sunL.target);

function leafCluster(x, y, z, r, g, n = 3, seed = 0) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.6 + 0.4 * rnd(seed + i)), 0), i % 2 ? leafM : leafM2);
  m.position.set(x + (rnd(seed + i + 10) - 0.5) * r * 1.4, y + (rnd(seed + i + 20) - 0.5) * r, z + (rnd(seed + i + 30) - 0.5) * r * 0.8); m.rotation.set(rnd(seed + i) * 3, rnd(seed + i + 1) * 3, 0); m.castShadow = m.receiveShadow = true; g.add(m); } }
function branch(x0, y0, len, ang, side, z, g, mat = branchM, r = 0.06) {
  const b = new THREE.Group(); b.position.set(x0, y0, z); b.rotation.z = side * -ang; g.add(b);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r, len, 5), mat); c.position.y = len / 2; c.castShadow = true; b.add(c); return b; }

function makeTree(P, pi) {
  const g = new THREE.Group(); g.position.x = P.x; scene.add(g); P.g = g;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, SKY1 - SKY0), new THREE.MeshBasicMaterial({ map: skyTex, fog: false })); sky.position.set(0, (SKY0 + SKY1) / 2, -40); g.add(sky);
  const stars = new THREE.Mesh(new THREE.PlaneGeometry(60, SKY1 - SKY0), new THREE.MeshBasicMaterial({ map: starTex, transparent: true, fog: false, depthWrite: false })); stars.position.set(0, (SKY0 + SKY1) / 2, -39.9); g.add(stars);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: 0xffd090, fog: false })); sun.position.set(4.5, 36, -39.5); g.add(sun);
  const moonD = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshBasicMaterial({ color: 0xe8ecff, fog: false })); moonD.position.set(2.2, 19, -39.5); moonD.visible = false; g.add(moonD);
  for (const [z, hgt, col, s] of [[-24, 30, '#0d1424', 11], [-14, 24, '#0a0f1a', 23], [-7, 17, '#070a10', 37]]) {
    const t = pineTex(s + pi * 7, col); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(50, hgt), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(0, hgt / 2 - 0.5, z); g.add(m); }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std(0x18241a, 1)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  for (let i = 0; i < 6; i++) leafCluster(-2.5 + i * 1.1 + rnd(i + pi) * 0.5, 0.25, -1.2 - rnd(i + 3) * 1.5, 0.45, g, 3, i * 5 + pi);
  // trunk (tilted group so the tree can sway)
  const tree = new THREE.Group(); g.add(tree); P.tree = tree;
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, TOP - 0.3, 7), trunkM); tr.position.set(TRX, (TOP - 0.3) / 2, -0.05); tr.castShadow = tr.receiveShadow = true; tree.add(tr);
  for (let i = 0; i < 5; i++) { const r = branch(TRX, 0.05, 0.7, 1.35, i % 2 ? 1 : -1, -0.2 + i * 0.1, tree, branchM, 0.09); r.rotation.y = i * 1.3; }
  // side branches with leaves (kept off the climbing side's front)
  for (let y = 2.4, k = 0; y < 27; y += 1.55, k++) {
    const side = k % 2 ? 1 : -1, z = side > 0 ? -0.15 : -0.45, len = 0.9 + 0.6 * rnd(k + pi * 3), ang = 0.85 + 0.3 * rnd(k + 9);
    branch(TRX, y, len, ang, side, z, tree);
    const ex = TRX + side * Math.sin(ang) * len, ey = y + Math.cos(ang) * len; leafCluster(ex, ey, z - 0.1, 0.42 + 0.15 * rnd(k), tree, 3, k * 11 + pi);
    if (k % 3 === 1) leafCluster(TRX + 0.1, y + 0.6, -0.85, 0.5, tree, 2, k * 13 + pi);
  }
  // canopy
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; leafCluster(TRX + Math.cos(a) * 1.0, 27.4 + (i % 3) * 0.8 + rnd(i) * 0.4, -0.45 + Math.sin(a) * 0.55 - 0.3, 0.6, tree, 2, 100 + i * 3 + pi); }
  leafCluster(TRX, 29.5, -0.5, 0.6, tree, 3, 300 + pi);
  // special branches
  if (P === PH_) { P.dry = branch(TRX - 0.1, 10.0, 1.3, 1.2, -1, 0.05, tree, dryM, 0.05); }
  const rim = new THREE.PointLight(P.hex, 5, 5, 1.6); g.add(rim); P.rim = rim;
}
PANELS.forEach(makeTree);
PANELS.forEach((P, i) => { const ch = makeChar(i === 0); ch.glowCol = P.glow; ch.glowK = 0.45; P.ch = ch; });

// ---------- bear (2D, our outlined style) ----------
function bearAt(P, t) {
  const roarBase = Math.max(pulse(t, 0.2, 0.7), pulse(t, 3.3, 0.6), pulse(t, 6.2, 0.6), pulse(t, 9.6, 0.6));
  if (t < 1.0) return { mode: 'stand', x: -0.95, y: 0, ph: t * 1.3, roar: roarBase, swipe: Math.sin(t * 5) * 0.5 + 0.5, look: 0.5 };
  const bx = lerp(-0.8, -0.44, prog(t, 1.0, 1.5));
  const h = heightAt(P, t), PH = t * 1.5;               // shared climbing rhythm: all bears move in unison
  const G = lerp(4.2, 3.0, prog(t, 2, 10));            // shared gap below the hero
  const YB = tt => Math.max(0.6, heightAt(P, tt) - lerp(4.2, 3.0, prog(tt, 2, 10)));   // same gap & rhythm in every column
  if (P === PD) { const gap = t < 10 ? G : t < 19 ? 3.0 : lerp(3.0, 1.45, ease(prog(t, 19, 22.4)));
    const y = Math.max(0.6, h - gap); return { mode: 'climb', x: bx, y, ph: PH, roar: Math.max(roarBase, pulse(t, 19.2, 0.5), pulse(t, 21.4, 0.5)), look: 0.7 }; }
  if (P === PM) {
    if (t < 10) { const y = YB(t); return { mode: 'climb', x: bx, y, ph: PH, roar: roarBase, look: 0.6 }; }
    const y = lerp(YB(10), 12.15, ease(prog(t, 10, 10.9)));
    const open = t < EATT ? ease(prog(t, 10.5, 11.0)) * 1.25 : (t < 13 ? 0.35 + 0.35 * Math.abs(Math.sin((t - EATT) * 9)) : 0.15);
    return { mode: 'climb', x: bx, y, ph: PH, roar: open, look: t < EATT ? 1.0 : 0.6, chew: t > EATT };
  }
  // PE: closes in, grabs, throws
  if (t < 16.4) { const y = t < 10 ? YB(t) : lerp(YB(10), h - 1.35, ease(prog(t, 10, 16.4))); return { mode: 'climb', x: bx, y, ph: PH, roar: Math.max(roarBase, pulse(t, 14.5, 0.5)), look: 0.7 }; }
  return { mode: t < THROW + 0.2 ? 'shake' : 'climb', x: bx, y: 15.05, ph: 24, roar: Math.max(pulse(t, 16.4, 0.5), 0.6 * pulse(t, THROW, 0.6)), look: 0.4 };
}
function taper(p0, p1, w0, w1) {   // capsule-like tapered polygon in screen space
  const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy) || 1e-3, nx = -dy / len, ny = dx / len, ang = Math.atan2(ny, nx); const pts = [];
  for (let i = 0; i <= 8; i++) { const a = ang - Math.PI * i / 8; pts.push([p1.x + Math.cos(a) * w1 / 2, p1.y + Math.sin(a) * w1 / 2]); }
  for (let i = 0; i <= 8; i++) { const a = ang + Math.PI - Math.PI * i / 8; pts.push([p0.x + Math.cos(a) * w0 / 2, p0.y + Math.sin(a) * w0 / 2]); }
  return pts;
}
function drawBear(B, grey = 0, z = 0.35) {
  const p = (x, y) => sw(x, y, z); const H0 = p(B.x, B.y), U = p(B.x, B.y + 1); const k = Math.abs(U.y - H0.y) || 1; const ol = Math.max(3, 0.02 * k);
  const g = c => mixHex(c, '#6e7279', grey);
  const FUR = g('#5f3c22'), FURD = g('#3e2514'), FURL = g('#8a5d37'), MUZ = g('#7d5534'), INNER = g('#3a2215'), PAD = g('#2a1a12'), CLAW = g('#efe8d8');
  const t = performanceT, shk = B.mode === 'shake' ? Math.sin(t * 42) * 0.05 : 0;
  let Hp, S, C, dir, fn, ff, en, ef, kn, kf, hn, hf;
  if (B.mode === 'stand') {
    Hp = [B.x, 0.8]; S = [B.x + 0.3, 1.7]; C = [S[0] + 0.12, S[1] + 0.36]; dir = [0.9, 0.42];
    const w = B.swipe; fn = [S[0] + 0.7, S[1] + 0.05 + 0.3 * w]; ff = [S[0] + 0.55, S[1] + 0.45 - 0.25 * w];
    en = [S[0] + 0.36, S[1] - 0.12]; ef = [S[0] + 0.3, S[1] + 0.18];
    kn = [Hp[0] + 0.2, 0.42]; kf = [Hp[0] - 0.02, 0.42]; hn = [Hp[0] + 0.16, 0.06]; hf = [Hp[0] - 0.16, 0.06];
  } else {
    const s = Math.sin(B.ph * Math.PI * 2), x = B.x + shk, y = B.y;
    Hp = [x, y]; S = [x + 0.04, y + 0.95]; C = [x - 0.06, y + 1.32]; dir = [0.5, 0.87];
    if (B.mode === 'shake') { fn = [x + 0.37, y + 1.0 + shk * 2]; ff = [x + 0.35, y + 1.18 - shk * 2]; }
    else { fn = [x + 0.37, y + 1.12 + 0.18 * s]; ff = [x + 0.35, y + 1.12 - 0.18 * s]; }
    en = [x + 0.14, (S[1] + fn[1]) / 2 - 0.16]; ef = [x + 0.12, (S[1] + ff[1]) / 2 - 0.14];
    kn = [x + 0.3, y + 0.02 - 0.1 * s]; kf = [x + 0.26, y + 0.06 + 0.1 * s]; hn = [x + 0.38, y - 0.36 - 0.1 * s]; hf = [x + 0.36, y - 0.3 + 0.1 * s];
  }
  const P = {}; for (const [n, v] of Object.entries({ Hp, S, C, fn, ff, en, ef, kn, kf, hn, hf })) P[n] = p(v[0], v[1]);
  const M = m => m * k; const dx = dir[0], dy = -dir[1], nx = -dy, ny = dx;   // screen-space facing + normal
  const shapes = []; const add = (pts, col, line) => shapes.push({ pts, col, line });
  const circ = (c, rx, ry = rx, rot = 0, n = 24) => { const a = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, X = Math.cos(an) * rx, Y = Math.sin(an) * ry; a.push([c.x + X * Math.cos(rot) - Y * Math.sin(rot), c.y + X * Math.sin(rot) + Y * Math.cos(rot)]); } return a; };
  const paw = (c, col, to) => { const a = Math.atan2(to.y - c.y, to.x - c.x); add(circ(c, M(0.11), M(0.085), a), col);
    for (let i = -1.5; i <= 1.5; i++) { const b = { x: c.x + Math.cos(a) * M(0.08) + Math.cos(a + Math.PI / 2) * i * M(0.045), y: c.y + Math.sin(a) * M(0.08) + Math.sin(a + Math.PI / 2) * i * M(0.045) };
      const tip = { x: b.x + Math.cos(a + 0.35) * M(0.13), y: b.y + Math.sin(a + 0.35) * M(0.13) };
      add([[b.x + Math.cos(a + Math.PI / 2) * M(0.016), b.y + Math.sin(a + Math.PI / 2) * M(0.016)], [tip.x, tip.y], [b.x - Math.cos(a + Math.PI / 2) * M(0.016), b.y - Math.sin(a + Math.PI / 2) * M(0.016)]], CLAW); } };
  const trunkDir = B.mode === 'stand' ? p(S[0] + 2, S[1] + 0.3) : p(B.x + 2, B.y + 1.1);
  // far limbs
  add(taper(P.Hp, P.kf, M(0.27), M(0.2)), FURD); add(taper(P.kf, P.hf, M(0.2), M(0.16)), FURD); add(circ(P.hf, M(0.12), M(0.08), 0.3), FURD);
  add(taper(P.S, P.ef, M(0.22), M(0.17)), FURD); add(taper(P.ef, P.ff, M(0.17), M(0.15)), FURD); paw(P.ff, FURD, trunkDir);
  // body + shoulder hump
  add(taper(P.Hp, P.S, M(0.66), M(0.56)), FUR);
  const hump = p(S[0] - 0.12, S[1] - 0.12); add(circ(hump, M(0.3)), FUR);
  // near limbs
  add(taper(P.Hp, P.kn, M(0.3), M(0.22)), FUR); add(taper(P.kn, P.hn, M(0.22), M(0.17)), FUR); add(circ(P.hn, M(0.13), M(0.085), 0.3), FUR);
  add(taper(P.S, P.en, M(0.25), M(0.19)), FUR); add(taper(P.en, P.fn, M(0.19), M(0.16)), FUR); paw(P.fn, FUR, trunkDir);
  // fur tufts along the back (away from trunk)
  const tufts = (A, Bp, n, sz, col) => { const vx = Bp.x - A.x, vy = Bp.y - A.y, L = Math.hypot(vx, vy) || 1; let px = -vy / L, py = vx / L; if (px > 0) { px = -px; py = -py; }
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, c = { x: A.x + vx * u, y: A.y + vy * u }, w = sz * (0.8 + 0.4 * rnd(i * 7 + n)), b0 = { x: c.x - vx / L * w * 0.6, y: c.y - vy / L * w * 0.6 }, b1 = { x: c.x + vx / L * w * 0.6, y: c.y + vy / L * w * 0.6 };
      add([[b0.x, b0.y], [c.x + px * w * 1.1 - vx / L * w * 0.5, c.y + py * w * 1.1 - vy / L * w * 0.5], [b1.x, b1.y]], col); } };
  { const bw = M(0.31); const sh = (pt, k2) => { const vx = P.S.x - P.Hp.x, vy = P.S.y - P.Hp.y, L = Math.hypot(vx, vy); let px = -vy / L, py = vx / L; if (px > 0) { px = -px; py = -py; } return { x: pt.x + px * bw * k2, y: pt.y + py * bw * k2 }; };
    tufts(sh(P.Hp, 0.85), sh(P.S, 0.95), 6, M(0.07), FUR); tufts(sh(P.S, 0.9), { x: P.C.x, y: P.C.y }, 3, M(0.06), FUR); }
  // head in profile: local frame f (snout) / u (top of head, away from trunk)
  const r = M(0.3), hd = P.C; const fx = dx, fy = dy; let ux = -fy, uy = fx; if (ux > 0) { ux = -ux; uy = -uy; }
  const L2 = (X, Y) => [hd.x + (fx * X + ux * Y) * r, hd.y + (fy * X + uy * Y) * r];
  const LP = (X, Y) => { const q = L2(X, Y); return { x: q[0], y: q[1] }; };
  const ro = clamp(B.roar || 0), ja = -ro * 0.62, hx = 0.05, hy = -0.22;
  const rotJ = (X, Y) => { const c = Math.cos(ja), s2 = Math.sin(ja), X0 = X - hx, Y0 = Y - hy; return L2(hx + X0 * c - Y0 * s2, hy + X0 * s2 + Y0 * c); };
  const earA = LP(-0.5, 0.78); add(circ(earA, r * 0.27), FUR);
  const lowJaw = [[0.05, -0.2], [1.05, -0.2], [1.12, -0.3], [0.95, -0.42], [0.45, -0.55], [-0.15, -0.6]];
  add(lowJaw.map(q => rotJ(q[0], q[1])), FURD);
  const skull = [[-0.95, 0.05], [-0.85, 0.5], [-0.5, 0.82], [0.05, 0.82], [0.4, 0.62], [0.8, 0.5], [1.2, 0.44], [1.42, 0.34], [1.5, 0.16], [1.42, -0.02], [1.2, -0.12], [0.7, -0.16], [0.1, -0.22], [-0.4, -0.55], [-0.85, -0.45]];
  add(skull.map(q => L2(q[0], q[1])), FUR);
  // cheek tufts
  add([L2(-0.45, -0.5), L2(-0.75, -0.78), L2(-0.62, -0.42)], FUR); add([L2(-0.2, -0.45), L2(-0.4, -0.8), L2(-0.35, -0.4)], FUR);
  // draw: outlines then fills (one merged silhouette)
  octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round';
  octx.fillStyle = DARK; octx.strokeStyle = DARK; octx.lineWidth = ol * 2;
  for (const s2 of shapes) { poly(s2.pts); octx.fill(); octx.stroke(); }
  // mouth interior (between upper lip and rotated lower jaw)
  if (ro > 0.05) {
    const inner = [L2(1.3, -0.08), L2(0.7, -0.14), L2(0.12, -0.2), rotJ(0.12, -0.24), rotJ(0.7, -0.24), rotJ(1.05, -0.22)];
    poly(inner); octx.fillStyle = g('#2a0406'); octx.fill(); octx.lineWidth = ol; octx.strokeStyle = DARK; octx.stroke();
    poly([L2(0.25, -0.2), rotJ(0.3, -0.26), rotJ(0.8, -0.26), L2(0.9, -0.16)]); octx.fillStyle = g('#7a1018'); octx.globalAlpha = 0.7; octx.fill(); octx.globalAlpha = 1;
    const tg = [rotJ(0.2, -0.24), rotJ(0.55, -0.15), rotJ(0.85, -0.2), rotJ(0.75, -0.28), rotJ(0.3, -0.3)]; poly(tg); octx.fillStyle = g('#c2475a'); octx.fill();
  }
  for (const s2 of shapes) { poly(s2.pts); octx.fillStyle = s2.col; octx.fill(); if (s2.col === CLAW) { octx.lineWidth = Math.max(1, ol * 0.5); octx.strokeStyle = DARK; octx.stroke(); } }
  // belly + fur strokes (detail)
  const mid = { x: (P.Hp.x + P.S.x) / 2, y: (P.Hp.y + P.S.y) / 2 }; const bdir = Math.atan2(P.S.y - P.Hp.y, P.S.x - P.Hp.x);
  const bel = { x: mid.x + Math.cos(bdir - Math.PI / 2) * M(-0.12), y: mid.y + Math.sin(bdir - Math.PI / 2) * M(-0.12) };
  octx.save(); poly(shapes.find(q => q.col === FUR && q.pts.length > 18).pts); octx.clip(); octx.fillStyle = FURL; octx.globalAlpha = 0.45; poly(circ(bel, M(0.42), M(0.16), bdir)); octx.fill(); octx.restore();
  octx.strokeStyle = g('#2e1a0d'); octx.lineWidth = Math.max(1.5, ol * 0.55);
  for (let i = 0; i < 12; i++) { const u = 0.12 + 0.8 * rnd(i + 3), v = (rnd(i + 11) - 0.5) * 0.5; const q = { x: P.Hp.x + (P.S.x - P.Hp.x) * u + Math.cos(bdir + Math.PI / 2) * M(v), y: P.Hp.y + (P.S.y - P.Hp.y) * u + Math.sin(bdir + Math.PI / 2) * M(v) };
    octx.beginPath(); octx.moveTo(q.x, q.y); octx.quadraticCurveTo(q.x + Math.cos(bdir + 2.6) * M(0.05), q.y + Math.sin(bdir + 2.6) * M(0.05), q.x + Math.cos(bdir + 3.0) * M(0.1), q.y + Math.sin(bdir + 3.0) * M(0.1)); octx.stroke(); }
  // head details
  octx.fillStyle = INNER; { const e = LP(-0.55, 0.84); octx.beginPath(); octx.arc(e.x, e.y, r * 0.13, 0, 7); octx.fill(); }
  poly([L2(0.55, 0.35), L2(1.15, 0.3), L2(1.35, 0.12), L2(1.2, -0.06), L2(0.7, -0.08), L2(0.45, 0.05)]); octx.fillStyle = MUZ; octx.fill();   // muzzle
  octx.strokeStyle = g('#2e1a0d'); octx.lineWidth = Math.max(1.5, r * 0.05);
  for (const wx of [0.72, 0.86, 1.0]) { octx.beginPath(); const a1 = LP(wx - 0.05, 0.5), a2 = LP(wx + 0.03, 0.4), a3 = LP(wx, 0.3); octx.moveTo(a1.x, a1.y); octx.quadraticCurveTo(a2.x, a2.y, a3.x, a3.y); octx.stroke(); }   // snarl wrinkles
  { const nz = LP(1.38, 0.2); octx.fillStyle = PAD; octx.beginPath(); octx.ellipse(nz.x, nz.y, r * 0.17, r * 0.12, Math.atan2(fy, fx), 0, 7); octx.fill();
    const hl = LP(1.36, 0.27); octx.fillStyle = 'rgba(255,255,255,.45)'; octx.beginPath(); octx.arc(hl.x, hl.y, r * 0.04, 0, 7); octx.fill(); }
  // eye: glowing amber, angry brow
  { const e = LP(0.3, 0.42), ea = Math.atan2(fy, fx); octx.save(); octx.shadowColor = grey > 0.5 ? 'rgba(0,0,0,0)' : 'rgba(255,190,40,0.9)'; octx.shadowBlur = r * 0.5;
    octx.fillStyle = grey > 0.5 ? '#9a9a9a' : '#ffc21f'; octx.beginPath(); octx.ellipse(e.x, e.y, r * 0.15, r * 0.085, ea, 0, 7); octx.fill(); octx.restore();
    octx.fillStyle = DARK; octx.beginPath(); octx.ellipse(e.x + fx * r * 0.02, e.y + fy * r * 0.02, r * 0.03, r * 0.075, ea, 0, 7); octx.fill();
    octx.strokeStyle = DARK; octx.lineWidth = Math.max(2.5, r * 0.1); const b1 = LP(0.08, 0.6), b2 = LP(0.5, 0.48); octx.beginPath(); octx.moveTo(b1.x, b1.y); octx.lineTo(b2.x, b2.y); octx.stroke(); }
  // teeth: fangs always peek out (snarl); more when the jaw opens
  const tooth = (bx, by, len, down, jaw) => { const P0 = jaw ? rotJ : L2, w = 0.055; const a = P0(bx - w, by), b2 = P0(bx + w, by), c = P0(bx, by + (down ? -len : len));
    octx.beginPath(); octx.moveTo(a[0], a[1]); octx.lineTo(c[0], c[1]); octx.lineTo(b2[0], b2[1]); octx.closePath(); octx.fillStyle = '#f4ecd8'; octx.fill(); octx.lineWidth = Math.max(1, ol * 0.45); octx.strokeStyle = DARK; octx.stroke(); };
  tooth(1.12, -0.1, 0.2 + 0.08 * ro, true, false); tooth(0.62, -0.15, 0.16 + 0.06 * ro, true, false);
  if (ro > 0.05) { for (const tx of [0.8, 0.95, 0.42]) tooth(tx, -0.13, 0.08, true, false); tooth(0.95, -0.24, 0.17, false, true); tooth(0.5, -0.24, 0.13, false, true); for (const tx of [0.7, 0.82]) tooth(tx, -0.24, 0.07, false, true);
    octx.strokeStyle = g('#d0566a'); octx.lineWidth = Math.max(1.5, r * 0.05); const g1 = L2(1.25, -0.1), g2 = L2(0.2, -0.2); octx.beginPath(); octx.moveTo(g1[0], g1[1]); octx.lineTo(g2[0], g2[1]); octx.stroke(); }
  octx.restore();
  const mo = rotJ(0.75, -0.1), mu = L2(0.75, -0.1);
  return { mouth: { x: (mo[0] + mu[0]) / 2, y: (mo[1] + mu[1]) / 2 } };
}
let performanceT = 0;

// ---------- climbers ----------
const BROKEN = { lean: 0.1, head: 0.7, L: [0.5, 1.5, 0.25], R: [-0.7, -0.3, 0.45], aL: [2.2, 0.4, -1.7, 0], aR: [0.3, 1.3, 2.5, 0] };
function place(P, t) {
  const ch = P.ch; ch.tag = null; ch.grey = 0; ch.root.visible = true; P.vis = true; ch.root.quaternion.identity(); P.camH = null; P.tagTxt = null;
  setBulk(ch, P === PD ? 0.2 + 0.4 * prog(t, 0, 22) : 0.12);
  const h = heightAt(P, t), climb = (hh, ph) => { applyPose(ch, mixPose(CLIMB_A, CLIMB_B, 0.5 + 0.5 * Math.sin(ph))); orient(ch, [1, 0, 0.15]); pelvisAt(ch, [P.x + CLX, hh + 0.55, 0.25]); };
  const phase = hh => hh / 0.62 * Math.PI;
  if (P === PD) { const low = prog(t, 19, 20) * (1 - prog(t, 22.6, 22.8)); climb(h, phase(h)); if (low > 0) ch.neck.rotation.z += Math.sin(t * 45) * 0.05 * low; P.camH = h; return; }
  if (P === PM) {
    if (t < 10) { climb(h, phase(h)); P.camH = h; return; }
    if (t < 11.0) { const f = ease(prog(t, 10, 10.4)); const tp = { ...TAUNT, aL: [0.6, 1.4 + 0.5 * Math.sin(t * 16), 0.7, 0] }; applyPose(ch, mixPose(CLIMB_A, tp, f)); orient(ch, [lerp(1, 0.25, f), 0, lerp(0.15, 1, f)]);
      pelvisAt(ch, [P.x + CLX - 0.1 * f, 14.55, 0.25]); P.tagTxt = 'COME GET ME!'; P.tagA = prog(t, 10.2, 10.35); P.camH = 13.4; return; }
    // slips, drops straight into the jaws
    const dt = t - 11.0; applyPose(ch, FLAIL); const r = dt * 2.5; orient(ch, [Math.cos(r), Math.sin(r), 0.6], [-Math.sin(r), Math.cos(r), 0]);
    pelvisAt(ch, [P.x + CLX - 0.05, 14.55 - 5.2 * dt * dt, 0.4]); P.camH = 13.4; if (t >= EATT) P.vis = false; return;
  }
  // PE: climbs slowly, gets grabbed, thrown, hits the ground
  if (t < 16.4) { climb(h, phase(h)); P.camH = h; return; }
  if (t < THROW) { applyPose(ch, { ...FLAIL, aL: [2.2, 0.5, 0.4, 0], aR: [2.9, 0.2, 0.2, 0] }); orient(ch, [1, 0, 0.3]); pelvisAt(ch, [P.x + CLX + Math.sin(t * 40) * 0.05, 16.55 - 0.15 * prog(t, 16.4, 16.6), 0.3]); P.camH = 16; P.tagTxt = 'NO NO NO'; P.tagA = 1; return; }
  if (t < LAND) { const q = throwPos(t), dt = t - THROW; applyPose(ch, FLAIL); const r = dt * 6; orient(ch, [Math.cos(r), Math.sin(r), 0.5], [-Math.sin(r), Math.cos(r), 0]);
    pelvisAt(ch, [P.x + q.x, q.y + 0.3, 0.35]); P.camH = Math.max(1.0, q.y - 0.4); return; }
  ch.grey = clamp((t - LAND - 0.25) / 0.6); applyPose(ch, BROKEN); orient(ch, [0, -1, 0], [-1, 0, 0.25]); const q = throwPos(LAND); pelvisAt(ch, [P.x + q.x, 0.14, 0.35]); P.camH = 1.0;
}

// ---------- gore (cartoon) ----------
function blood(cx, cy, t0, t, n, seed, spread = 1, grey = 0) {
  const dt = t - t0; if (dt < 0) return; octx.save(); const col = mixHex('#d0101f', '#6e7279', grey);
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * rnd(seed + i)), sp = (180 + 420 * rnd(seed + i + 50)) * spread; const life = 0.6 + 0.6 * rnd(seed + i + 90);
    if (dt > life) continue; const x = cx + Math.cos(a) * sp * dt * (rnd(seed + i + 7) < 0.5 ? -1 : 1), y = cy + Math.sin(a) * sp * dt + 900 * dt * dt; const r = 3 + 7 * rnd(seed + i + 30);
    octx.globalAlpha = 1 - dt / life; octx.fillStyle = DARK; octx.beginPath(); octx.arc(x, y, r + 2, 0, 7); octx.fill(); octx.fillStyle = col; octx.beginPath(); octx.arc(x, y, r, 0, 7); octx.fill(); }
  octx.restore();
}
function splat(cx, cy, r, seed, a = 1, grey = 0) { if (a <= 0) return; octx.save(); octx.globalAlpha = a; const col = mixHex('#b80d1b', '#5a5d63', grey); octx.fillStyle = col;
  octx.beginPath(); for (let i = 0; i <= 14; i++) { const an = i / 14 * Math.PI * 2, rr = r * (0.6 + 0.5 * rnd(seed + i)); octx.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * 0.45); } octx.fill();
  for (let i = 0; i < 6; i++) { const an = rnd(seed + i + 20) * 6.28, d = r * (1.1 + 0.6 * rnd(seed + i + 30)); octx.beginPath(); octx.arc(cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.45, r * 0.1 * (0.5 + rnd(seed + i)), 0, 7); octx.fill(); } octx.restore(); }
function comic(s, x, y, t0, t, col = '#fff') { const dt = t - t0; if (dt < 0 || dt > 1.1) return; const sc = lerp(1.6, 1, easeOut(prog(dt, 0, 0.15))), a = 1 - prog(dt, 0.8, 1.1);
  octx.save(); octx.translate(x, y); octx.rotate(-0.12); octx.scale(sc, sc); octx.globalAlpha = a; octx.font = `900 54px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.lineJoin = 'round'; octx.lineWidth = 12; octx.strokeStyle = '#ff2a3d'; octx.strokeText(s, 0, 0); octx.lineWidth = 5; octx.strokeStyle = DARK; octx.strokeText(s, 0, 0); octx.fillStyle = col; octx.fillText(s, 0, 0); octx.restore(); }
function legsFromMouth(m, t, grey) {   // two broken legs sticking out of the jaws, pulled in
  const dt = t - EATT; if (dt < 0 || dt > 1.3) return; const L = 70 * (1 - ease(prog(dt, 0.6, 1.3))); if (L < 4) return;
  const base = mixHex('#f6f7fa', '#6e7279', grey); octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  for (const [s, ph] of [[-1, 0], [1, 1.3]]) { const w = Math.sin(t * 18 + ph) * 0.25; const k1 = { x: m.x + s * 10 + Math.sin(-0.3 * s + w) * L, y: m.y - Math.cos(-0.3 * s + w) * L }; const k2 = { x: k1.x + Math.sin(1.3 * s + w) * L * 0.9, y: k1.y - Math.cos(1.3 * s + w) * L * 0.9 };
    octx.strokeStyle = DARK; octx.lineWidth = 22; octx.beginPath(); octx.moveTo(m.x, m.y); octx.lineTo(k1.x, k1.y); octx.lineTo(k2.x, k2.y); octx.stroke();
    octx.strokeStyle = base; octx.lineWidth = 13; octx.beginPath(); octx.moveTo(m.x, m.y); octx.lineTo(k1.x, k1.y); octx.lineTo(k2.x, k2.y); octx.stroke(); }
  octx.restore();
}

// ---------- 2D overlays ----------
const camYOf = P => Math.max(P.camH + 0.35, 2.6);
function colFrame(i, P, t, appear) {
  const x0 = colX(i), y0 = COL_Y, quit = t >= P.quitT + 0.2, gq = clamp((t - P.quitT - 0.2) / 0.6);
  if (quit) { octx.save(); octx.beginPath(); octx.rect(x0, y0, CW, COL_H); octx.clip();
    octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq; octx.fillStyle = '#808080'; octx.fillRect(x0, y0, CW, COL_H);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.42 * gq; octx.fillStyle = '#000'; octx.fillRect(x0, y0, CW, COL_H); octx.restore(); }
  const col = quit ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear;
  const hg = octx.createLinearGradient(0, y0, 0, y0 + 190); hg.addColorStop(0, 'rgba(0,0,0,.75)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = hg; octx.fillRect(x0, y0, CW, 190);
  octx.strokeStyle = col; octx.lineWidth = 3; if (!quit) { octx.shadowColor = P.col; octx.shadowBlur = 16 + 18 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.roundRect(x0 + 1.5, y0 + 1.5, CW - 3, COL_H - 3, 14); octx.stroke(); octx.shadowBlur = 0;
  octx.fillStyle = col; octx.beginPath(); octx.arc(x0 + 20, y0 + 34, 6, 0, 7); octx.fill();
  text(P.name, x0 + 33, y0 + 35, 31, 900, col, 2, 1, 'left', quit ? null : P.col);
  const hm = maxH(P, t); text(`${hm}m`, x0 + 16, y0 + 94, 70, 900, quit ? '#6b6e75' : '#fff', 1, 1, 'left');
  const bw = CW - 32; octx.fillStyle = 'rgba(255,255,255,.12)'; octx.beginPath(); octx.roundRect(x0 + 16, y0 + 132, bw, 8, 4); octx.fill();
  octx.fillStyle = col; octx.shadowColor = col; octx.shadowBlur = quit ? 0 : 10; octx.beginPath(); octx.roundRect(x0 + 16, y0 + 132, Math.max(8, bw * hm / TOP), 8, 4); octx.fill();
  octx.restore();
  if (t >= P.quitT) {
    const sa = prog(t, P.quitT + 0.45, P.quitT + 0.62), ss = lerp(1.8, 1, easeOut(sa));
    octx.save(); octx.globalAlpha = sa; octx.translate(x0 + CW / 2, y0 + COL_H * 0.45); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.font = `900 40px ${FONT}`; octx.letterSpacing = '5px'; const sw2 = octx.measureText(P.stamp).width + 40; octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 5; octx.beginPath(); octx.roundRect(-sw2 / 2, -30, sw2, 60, 9); octx.stroke();
    octx.font = `900 40px ${FONT}`; octx.letterSpacing = '5px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText(P.stamp, 3, 3); octx.restore();
    text(P.excuse, x0 + CW / 2, y0 + COL_H * 0.45 + 62, 21, 800, '#cfd2d8', 3, prog(t, P.quitT + 0.7, P.quitT + 0.9));
  }
}
function aura(P, t, k = 1) {
  const p = scr(P.ch.pelvis); octx.save(); octx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) { const ph = (t * (0.35 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = p.x + (rnd(i + 3) - 0.5) * 200, y = p.y + 40 - ph * 220;
    octx.globalAlpha = k * Math.sin(ph * Math.PI) * 0.7; octx.fillStyle = P.col; octx.shadowColor = P.col; octx.shadowBlur = 10; octx.beginPath(); octx.arc(x, y, 2 + 2 * rnd(i + 5), 0, 7); octx.fill(); }
  octx.restore();
}
function sweat(P, t, k) {
  if (k <= 0) return; const hd = scr(P.ch.neck, 0, 0.17, 0); octx.save();
  for (let i = 0; i < 4; i++) { const ph = (t * 1.3 + i / 4) % 1; octx.globalAlpha = k * (1 - ph); octx.fillStyle = '#bfe3ff';
    octx.beginPath(); octx.ellipse(hd.x + (rnd(i) - 0.5) * 40, hd.y - 6 + ph * 60, 3.5, 6, 0, 0, 7); octx.fill(); }
  octx.restore();
}
function leaves(P, t, t0) { const dt = t - t0; if (dt < 0 || dt > 1.6) return; octx.save();
  for (let i = 0; i < 14; i++) { const x = CLX + (rnd(i + t0) - 0.5) * 1.4 + Math.sin(dt * 4 + i) * 0.15, y = camYOf(P) + 2.6 - dt * (1.2 + rnd(i + 2)) * 1.4; const p = sw(x, y, 0.5);
    octx.globalAlpha = 1 - dt / 1.6; octx.fillStyle = i % 2 ? '#2f5a33' : '#3e6b3a'; octx.beginPath(); octx.ellipse(p.x, p.y, 7, 4, dt * 6 + i, 0, 7); octx.fill(); } octx.restore(); }
function pill(label, y, red, alpha = 1, scale = 1, w = 300) {
  if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.92)'; octx.strokeStyle = red ? 'rgba(255,42,61,.95)' : 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (red) { octx.shadowColor = 'rgba(255,42,61,.9)'; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -50, w, 100, 50); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 62px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = red ? '#ff2a3d' : '#fff'; octx.fillText(label, 2, 4); octx.restore();
}

function colTag(P, ox, ww) {
  const hd = scr(P.ch.neck, 0, 0.17, 0); octx.save(); octx.globalAlpha = P.tagA; octx.font = `800 21px ${FONT}`; octx.letterSpacing = '2px';
  const tw = octx.measureText(P.tagTxt).width + 24; const x = clamp(hd.x, ox + 8 + tw / 2, ox + ww - 8 - tw / 2), y = hd.y - 62;
  octx.fillStyle = 'rgba(8,8,10,.88)'; octx.strokeStyle = P.col; octx.lineWidth = 2.5; octx.beginPath(); octx.roundRect(x - tw / 2, y - 19, tw, 38, 19); octx.fill(); octx.stroke();
  octx.fillStyle = '#fff'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(P.tagTxt, x + 1, y + 1); octx.restore();
}
// ---------- render ----------
let curSz = '';
function ensureSize2(ww, hh) { const key = ww + 'x' + hh; if (curSz === key) return; curSz = key; const pw = Math.round(RW * ww / W), ph = Math.round(RH * hh / H); renderer.setSize(pw, ph, false); composer.setSize(pw, ph); camera.aspect = ww / hh; camera.updateProjectionMatrix(); }
let GX = 0; const sw = (x, y, z) => scrW(GX + x, y, z);
function setupWorld(P, t, full) {
  const gq = clamp((t - P.quitT - 0.2) / 0.6);
  // tree sway when the bear shakes it
  let sway = 0;
  if (P === PM) sway = 0.008 * Math.sin(t * 30) * (t > EATT && t < 12.6 ? 1 : 0);
  if (P === PE) sway = 0.014 * Math.sin(t * 38) * (t > 16.4 && t < 17.1 ? 1 : 0);
  if (P === PD) sway = 0.004 * Math.sin(t * 9) * prog(t, 19, 20) * (1 - prog(t, 22.6, 23)) + (full ? 0.006 * Math.sin(t * 30) * pulse(t, 24.2, 0.5) : 0);
  P.tree.rotation.z = sway;
  if (P.dry) { const s = t > 8.3 ? t - 8.3 : 0; const bend = 0.25 * ease(prog(t, 7.8, 8.3)); P.dry.rotation.z = 1.2 - bend - s * 3; P.dry.position.set(TRX - 0.1 - s * 0.5, 10.0 - 4.9 * s * s, 0.05); P.dry.visible = s < 1.5; }
  const cy = full ? 30 : camYOf(P); P.rim.position.set(CLX + 0.8, cy + 0.4, 1.6); P.rim.intensity = (t >= P.quitT ? lerp(5, 0.4, gq) : 5);
  const up = clamp(cy / TOP); sunL.intensity = 1.6 * Math.pow(up, 2) + (full ? 0.6 : 0); sunL.position.set(P.x + 6, cy + 3, -4); sunL.target.position.set(P.x, cy, 0);
  moon.intensity = lerp(1.3, 0.7, up); moon.position.set(P.x - 5, cy + 7, 8); moon.target.position.set(P.x, cy - 1, 0);
  hemi.intensity = lerp(0.5, 0.75, up) + (full ? 0.5 : 0);
  scene.background.setHex(0x05060a); scene.fog.color.set(new THREE.Color(0x0c1020).lerp(new THREE.Color(0x6a3030), up * 0.6)); scene.fog.density = 0.018;
}
function renderCol(i, P, t, ox, oy, ww, hh, cam, full = false) {
  PANELS.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P && Q.vis; }); GX = P.x;
  const vis = P.vis;
  setupWorld(P, t, full);
  ensureSize2(ww, hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.04 * pulse(t, D1, 0.3) + 0.08 * pulse(t, D2, 0.4) + (P.quitT < 99 ? 0.12 * pulse(t, P.quitT, 0.3) : 0) + (P === PD ? 0.02 * prog(t, 19, 20) * (1 - prog(t, 22.6, 23)) : 0);
  const kk = Math.floor(t * 60); camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  bloom.strength = full ? 0.6 : 0.5;
  composer.render();
  octx.drawImage(renderer.domElement, ox, oy, ww, hh);
  octx.save(); octx.beginPath(); octx.roundRect(ox, oy, ww, hh, full ? 0 : 14); octx.clip(); HH = hh; OFFY = oy; WW = ww; OFFX = ox;
  performanceT = t;
  const B = full ? null : bearAt(P, t);
  if (!full) { const bg = t > P.quitT + 0.2 ? clamp((t - P.quitT - 0.2) / 0.6) : 0; P.ch.root.visible = vis; if (vis && t < P.quitT) aura(P, t, i === 0 ? 0.9 + 0.6 * prog(t, 19, 20) : 0.6);
    if (P === PE && t >= LAND) { const q = throwPos(LAND), g0 = sw(q.x + 0.1, 0.04, 0.35); splat(g0.x, g0.y, 30 + 45 * easeOut(prog(t, LAND, LAND + 0.8)), 77, 1, bg); }
    const bearAbove = B.mode !== 'stand'; if (bearAbove) drawSticks([P.ch], null, t); const bs = drawBear(B, bg, 0.35); if (!bearAbove) drawSticks([P.ch], null, t);
    if (P === PM && t >= EATT) { const m = bs.mouth; legsFromMouth(m, t, bg); splat(m.x + 4, m.y + 10, 16, 31, 1, bg); blood(m.x, m.y, EATT, t, 28, 5, 1, bg); blood(m.x, m.y, EATT + 0.35, t, 14, 55, 0.6, bg);
      for (let i = 0; i < 3; i++) { const ph = ((t - EATT) * 0.9 + i / 3) % 1; octx.save(); octx.fillStyle = mixHex('#c4101e', '#6e7279', bg); octx.globalAlpha = 1 - ph; octx.beginPath(); octx.ellipse(m.x + (i - 1) * 8, m.y + 14 + ph * 120, 3.5, 6, 0, 0, 7); octx.fill(); octx.restore(); }
      if (!CLEAN) comic('CHOMP!', m.x, m.y - 190, EATT, t); }
    if (P === PE && t >= LAND) { const p = scr(P.ch.pelvis); blood(p.x, p.y, LAND, t, 24, 88, 0.8, bg); if (!CLEAN) comic('CRACK!', p.x + 10, p.y - 140, LAND + 0.03, t);
      if (t < LAND + 0.5) { octx.save(); octx.strokeStyle = '#fff'; octx.lineWidth = 4; octx.globalAlpha = 1 - prog(t, LAND, LAND + 0.5); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; octx.beginPath(); octx.moveTo(p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 25); octx.lineTo(p.x + Math.cos(a) * 95, p.y + Math.sin(a) * 60); octx.stroke(); } octx.restore(); } }
    if (P === PE && t > THROW && t < THROW + 0.4 && !CLEAN) comic('THROWN!', OFFX + WW / 2, OFFY + HH * 0.32, THROW, t); }
  else { aura(P, t, 1.3); }
  if (P.tagTxt && !CLEAN && vis) colTag(P, ox, ww);
  if (P === PD && !full) sweat(P, t, prog(t, 19.3, 20.3) * (1 - prog(t, 22.6, 22.8)));
  if (P === PE) leaves(P, t, 16.5);
  const v = octx.createRadialGradient(ox + ww / 2, oy + hh / 2, hh * 0.2, ox + ww / 2, oy + hh / 2, hh * 0.65); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(ox, oy, ww, hh);
  octx.restore(); HH = H; OFFY = 0; WW = W; OFFX = 0;
}
const colCam = P => { const cy = camYOf(P); return { cp: [P.x + CLX + 0.12, cy, 19], look: [P.x + CLX + 0.12, cy, 0], fov: 24 }; };

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  PANELS.forEach(P => place(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0e0709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.1, 0.4 + i * 0.1)); if (ap <= 0) return;
      octx.save(); octx.translate(0, lerp(H, 0, ap)); renderCol(i, P, t, colX(i), COL_Y, CW, COL_H, colCam(P)); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.1, 0.55 + i * 0.1); if (ap > 0 && !CLEAN) colFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.5 * pulse(t, P.quitT, 0.18); if (f > 0.01) { octx.save(); octx.globalAlpha = f; octx.fillStyle = '#fff'; octx.fillRect(colX(i), COL_Y, CW, COL_H); octx.restore(); } });
    if (!CLEAN) {
      const ty = TT ? 175 : 118, a0 = prog(t, 0.15, 0.45);
      text('WHO ESCAPES', W / 2, ty, 76, 900, '#fff', 3, a0);
      octx.save(); octx.globalAlpha = a0; octx.font = `900 76px ${FONT}`; octx.letterSpacing = '3px'; const w1 = octx.measureText('THE ').width, w2 = octx.measureText('BEAR?').width; octx.restore();
      const x1 = W / 2 - (w1 + w2) / 2; text('THE', x1, ty + 82, 76, 900, '#fff', 3, a0, 'left'); text('BEAR?', x1 + w1, ty + 82, 76, 900, '#ff2a3d', 3, a0 * (1 + 0.0 * t), 'left', 'rgba(255,42,61,.85)');
      const caps = [[5.4, 9.8, "DON'T STOP. DON'T LOOK DOWN.", '#fff'], [11.6, 16.2, 'EGO LOOKED DOWN.', '#ffc45a'], [16.9, 19.0, 'DISCIPLINE WAS TOO SLOW.', '#7fc8ff'], [19.2, 22.75, 'THE BEAR IS RIGHT BEHIND HIM.', '#ff2a3d']];
      for (const [a, b, s, c] of caps) text(s, W / 2, TT ? 312 : 298, 28, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : null);
      text('EVERYONE QUITS. ONE STAYS.', W / 2, 1874, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center');
    }
    overlay('#fff', 0.3 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    const P = PD, ch = P.ch; const f = ease(prog(t, D2, D2 + 3.8));
    const v = ease(prog(t, D2 + 0.15, D2 + 0.7));
    applyPose(ch, breathe(mixPose(CLIMB_A, mixPose(TOPV, FLEX, ease(prog(t, 25.0, 25.5))), v), t)); orient(ch, [lerp(1, 0.25, v), 0, lerp(0.15, 1, v)]); setBulk(ch, 0.6); ch.glowK = 0.7; ch.grey = 0; ch.tag = null; ch.root.visible = true;
    pelvisAt(ch, [P.x + lerp(CLX, -0.05, v), lerp(30.0, 30.55, v), 0.3]);
    const cam = { cp: [P.x + lerp(-1.2, -0.7, f), lerp(31.6, 31.3, f), lerp(10.5, 9.0, f)], look: [P.x - 0.2, lerp(30.6, 30.4, f), 0], fov: 38 };
    renderCol(0, P, t, 0, 0, W, H, cam, true);
    // bear below the canopy, slipping down
    octx.save(); HH = H; OFFY = 0; WW = W; OFFX = 0; GX = P.x;
    const by = 27.6 - 2.4 * ease(prog(t, 24.0, 26.4)) - 0.1 * Math.sin(t * 9) * prog(t, 23.5, 24);
    drawBear({ mode: t > 24.0 ? 'shake' : 'climb', x: -0.45, y: by, ph: by * 1.6, roar: pulse(t, 23.3, 0.6) + 0.5 * pulse(t, 25.6, 0.5), look: 0.7 }, 0, 0.45);
    // claw scratches while sliding
    if (t > 24.0 && t < 26.6) { const p = sw(-0.12, by + 1.4, 0.4); octx.strokeStyle = 'rgba(255,230,200,.5)'; octx.lineWidth = 3; for (let i = 0; i < 3; i++) { octx.beginPath(); octx.moveTo(p.x + i * 10, p.y); octx.lineTo(p.x + i * 10, p.y - 60 * prog(t, 24.0, 26.4) - 10); octx.stroke(); } }
    drawSticks([ch], null, t); ch.glowK = 0.45;
    octx.restore();
    if (!CLEAN) {
      pill('30m', TT ? 330 : 300, true, prog(t, D2 + 0.15, D2 + 0.35), lerp(1.4, 1, easeOut(prog(t, D2 + 0.15, D2 + 0.5))));
      text('SAFE.', W / 2, TT ? 430 : 400, 34, 800, 'rgba(255,255,255,.9)', 12, prog(t, D2 + 0.6, D2 + 0.9));
      text('Fear kept him climbing.', W / 2, 1330, 56, 800, '#fff', 1, prog(t, 24.6, 25.0) * (1 - prog(t, 26.6, 26.95)));
    }
    overlay('#ffd9b0', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('The best motivation', W / 2, 800 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    text('is something chasing you.', W / 2, 880 - 20 * (1 - a1), 60, 700, '#f2f2f2', 1, a1);
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1040); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 104px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = '#ff2a3d'; octx.fillText('KEEP', 1, 0); octx.fillText('CLIMBING.', 1, 112); octx.restore(); }
    overlay('#ff2a3d', 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
