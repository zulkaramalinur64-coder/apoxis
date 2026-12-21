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
const _pcol = c => { if (c[0] === '#') return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); const m = c.match(/[\d.]+/g); return m.slice(0, 3).map(Number); };
const tone = (c, a) => { const p = _pcol(c); return `rgb(${p.map(v => Math.round(a > 0 ? v + (255 - v) * a : v * (1 + a))).join(',')})`; };
function softGrad(pts, col) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  const g = octx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, tone(col, 0.2)); g.addColorStop(0.45, col); g.addColorStop(1, tone(col, -0.3)); return g; }
const DARK = '#0a0c10'; const _bp = new THREE.Vector3(), _bn = new THREE.Vector3(), _bf = new THREE.Vector3(), _bu = new THREE.Vector3(), _bq = new THREE.Quaternion();
const poly = pts => { octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]); octx.closePath(); };
function drawSticks(list, R, t) {
  camera.updateMatrixWorld(); camera.getWorldDirection(_f);
  const L = list.filter(c => c.root.visible).map(c => { c.root.updateMatrixWorld(true); const p = scr(c.pelvis); return { c, d: p.w.clone().sub(camera.position).dot(_f) }; }).sort((a, b) => b.d - a.d);
  for (const { c: ch, d } of L) {
    if (d < 0.2) continue;
    const k = HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * d) * (ch.sz || 1); const b = Math.max(0, ch.bulk), fat = ch.fat;
    const P = { head: scr(ch.neck, 0, 0.17, 0), neck: scr(ch.neck), pel: scr(ch.pelvis, 0, 0.02, 0) };
    for (const s of ['L', 'R']) { const A = ch.arms[s], Lg = ch.legs[s]; P['s' + s] = scr(A.sho); P['e' + s] = scr(A.el); P['h' + s] = scr(A.hand); P['p' + s] = scr(Lg.hip); P['k' + s] = scr(Lg.knee); P['f' + s] = scr(Lg.foot); }
    const far = P.sL.z > P.sR.z ? 'L' : 'R', near = far === 'L' ? 'R' : 'L';
    const ol = Math.max(3, 0.022 * k);
    const base = ch.bodyCol || mixHex('#f6f7fa', '#6e7279', ch.grey), shade = ch.shadeCol || mixHex('#d8dce3', '#5b5f66', ch.grey); const OLC = ch.olCol || DARK;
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
    const legS = (sd, col) => { const pc = ch.pantsCol ? (col === base ? ch.pantsCol : mixHex(ch.pantsCol, '#000000', 0.25)) : col; const pw = ch.pantsCol ? (ch.pantsW || 1.25) : 1; add(limbPoly(P['p' + sd], P['k' + sd], (0.13 + 0.075 * b + 0.11 * fat) * k * pw, (0.1 + 0.03 * b + 0.05 * fat) * k * pw, 0.05 * b * k, 0.35, 0.4), pc); add(limbPoly(P['k' + sd], P['f' + sd], (0.1 + 0.035 * b + 0.06 * fat) * k * pw, (0.078 + 0.012 * b + 0.025 * fat) * k * pw, 0.045 * b * k, 0.28, -0.5), pc);
      if (ch.shoeCol) { const f = P['f' + sd], kn = P['k' + sd]; const dx = f.x - kn.x, dy = f.y - kn.y, Ln = Math.hypot(dx, dy) || 1; const cx = f.x + dx / Ln * 0.01 * k, cy = f.y + dy / Ln * 0.01 * k; const pts = []; for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; pts.push([cx + Math.cos(an) * 0.085 * k + (sd === 'L' ? 1 : -1) * 0, cy + Math.sin(an) * 0.05 * k * (Math.sin(an) < 0 ? 1.15 : 0.8)]); } add(pts, ch.shoeCol); }
      if (ch.shortsCol) { const h = P['p' + sd], kn = P['k' + sd]; const sl = ch.soft ? 0.62 : 0.82; add(limbPoly({ x: lerp(h.x, kn.x, -0.05), y: lerp(h.y, kn.y, -0.05) }, { x: lerp(h.x, kn.x, sl), y: lerp(h.y, kn.y, sl) }, (ch.soft ? 0.175 : 0.2) * k, (ch.soft ? 0.155 : 0.17) * k, 0, 0.5), col === base ? ch.shortsCol : tone(ch.shortsCol, -0.2)); } };
    const armS = (sd, col) => { add(limbPoly(P['s' + sd], P['e' + sd], (0.1 + 0.07 * b + 0.06 * fat) * k, (0.082 + 0.028 * b + 0.035 * fat) * k, 0.075 * b * k, 0.5, 0.7), ch.sleeveCol || col); add(limbPoly(P['e' + sd], P['h' + sd], (0.088 + 0.05 * b + 0.035 * fat) * k, (0.066 + 0.014 * b + 0.015 * fat) * k, 0.035 * b * k, 0.22), ch.sleeveCol2 ? (col === base ? ch.sleeveCol2 : mixHex(ch.sleeveCol2, '#000000', 0.25)) : col);
      const hd = P['h' + sd], el = P['e' + sd], dx = hd.x - el.x, dy = hd.y - el.y, L = Math.hypot(dx, dy) || 1; circ({ x: hd.x + dx / L * 0.02 * k, y: hd.y + dy / L * 0.02 * k }, (0.04 + 0.01 * b) * k, col); };
    const torso = col => {
      const N = P.neck, Pv = P.pel; const dx = N.x - Pv.x, dy = N.y - Pv.y, len = Math.hypot(dx, dy) || 1e-3, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      const sep = Math.abs((P.sL.x - P.sR.x) * nx + (P.sL.y - P.sR.y) * ny) / 2;
      // half-width profile from neck (0) to pelvis (1): neck, traps, round delts, chest/lats, waist, hips
      const wSh = Math.max((0.1 + 0.06 * b) * k, sep + (0.045 + 0.05 * b) * k);
      const prof = [[0, (0.052 + 0.03 * b) * k], [0.05, (0.07 + 0.07 * b) * k], [0.13, wSh * 0.93], [0.2, wSh], [0.3, wSh * 0.96], [0.42, wSh * (0.86 - 0.04 * b)], [0.62, Math.max((0.082 + 0.035 * b + 0.05 * fat) * k, wSh * 0.6)], [0.8, Math.max((0.085 + 0.035 * b + 0.06 * fat) * k, wSh * 0.6)], [1, Math.max((0.09 + 0.03 * b + 0.03 * fat) * k, wSh * 0.62)]];
      if (fat > 0) { const FB = [0.02, 0.04, 0.035, 0.04, 0.06, 0.08, 0.1, 0.1, 0.07]; prof.forEach((p, j) => p[1] += FB[j] * fat * k); }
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
      if (fat > 0.35) shapes.push({ line: [at(0.03, -0.09 * k), at(0.08, 0), at(0.03, 0.09 * k)], w: 0.011 * k });
      if (b > 0.2 && fat < 0.35) {
        const pw = wSh * 0.72;
        ln(at(0.2, 0), at(0.33, 0), at(0.4, 0));                                    // sternum
        ln(at(0.4, 0), at(0.45, pw * 0.55), at(0.33, pw)); ln(at(0.4, 0), at(0.45, -pw * 0.55), at(0.33, -pw));   // pec undersides
        ln(at(0.17, wSh * 0.62), at(0.24, wSh * 0.78), at(0.31, wSh * 0.74), 0.009); ln(at(0.17, -wSh * 0.62), at(0.24, -wSh * 0.78), at(0.31, -wSh * 0.74), 0.009);  // delt/pec split
      }
      if (b > 0.35 && fat < 0.2) {
        ln(at(0.48, 0), at(0.66, 0), at(0.86, 0), 0.009);                             // linea alba
        for (const tt of [0.55, 0.65, 0.75]) { const aw = wAt(tt) * 0.42; ln(at(tt, -aw), at(tt + 0.015, 0), at(tt, aw), 0.008); }
        const vw = wAt(0.8) * 0.75; ln(at(0.8, vw), at(0.9, vw * 0.55), at(0.98, vw * 0.2), 0.009); ln(at(0.8, -vw), at(0.9, -vw * 0.55), at(0.98, -vw * 0.2), 0.009);   // V-lines
      } else if (b > 0.05) shapes.push({ line: [at(0.3, -wSh * 0.5), at(0.34, 0), at(0.3, wSh * 0.5)], w: 0.012 * k });
    };
    const belly = () => { if (fat < 0.05) return;
      ch.pelvis.getWorldPosition(_bp); ch.neck.getWorldPosition(_bn); ch.spine.getWorldQuaternion(_bq); _bf.set(1, 0, 0).applyQuaternion(_bq); _bu.copy(_bn).sub(_bp);
      const away = _bf.dot(_f) > 0.25; if (away && !ch._bellyBack) return; if (!away && ch._bellyBack) return;
      const c3 = _bp.clone().addScaledVector(_bu, 0.36).addScaledVector(_bf, 0.11 * fat); const C = scrW(c3.x, c3.y, c3.z);
      const N = P.neck, Pv = P.pel; const ang = Math.atan2(N.y - Pv.y, N.x - Pv.x) + Math.PI / 2;
      const rx = (0.1 + 0.15 * fat) * k, ry = (0.1 + 0.13 * fat) * k; const pts = [];
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const sag = Math.sin(a) > 0 ? 1 + 0.12 * Math.sin(a) : 1; const x = Math.cos(a) * rx, y = Math.sin(a) * ry * sag; pts.push([C.x + x * Math.cos(ang) - y * Math.sin(ang), C.y + x * Math.sin(ang) + y * Math.cos(ang)]); }
      add(pts, base);
      // navel + soft underside crease + side shading
      const lp = (u, v) => [C.x + u * rx * Math.cos(ang) - v * ry * Math.sin(ang), C.y + u * rx * Math.sin(ang) + v * ry * Math.cos(ang)];
      if (away) return;
      shapes.push({ line: [lp(-0.08, 0.28), lp(0, 0.36), lp(0.08, 0.28)], w: 0.014 * k });
      shapes.push({ line: [lp(-0.7, 0.72), lp(0, 1.02), lp(0.7, 0.72)], w: 0.01 * k });
    };
    if (ch.armDepth) { const dOf = q => q.w.clone().sub(camera.position).dot(_f); const dp = dOf(P.neck); const back = s => dOf(P['h' + s]) > dp + 0.12 && dOf(P['e' + s]) > dp + 0.04;
      const dk = { L: dOf(P.kL) + dOf(P.fL), R: dOf(P.kR) + dOf(P.fR) }; const lf = dk.L > dk.R ? 'L' : 'R', ln = lf === 'L' ? 'R' : 'L'; const lcol = Math.abs(dk.L - dk.R) > 0.25 ? shade : base;
      legS(lf, lcol); for (const s of ['L', 'R']) if (back(s)) armS(s, shade); torso(ch.torsoCol || base); if (ch.dress) shapes.push({ fn: () => ch.dress(P, k, ol) }); legS(ln, base); for (const s of [far, near]) if (!back(s)) armS(s, base); }
    else { legS(far, shade); armS(far, shade); ch._bellyBack = true; belly(); ch._bellyBack = false; torso(base); legS(near, base); belly(); armS(near, base); }
    const rHead = 0.165 * k * (1 + 0.1 * fat);
    octx.save(); octx.globalAlpha = ch.alpha === undefined ? 1 : ch.alpha; octx.lineCap = 'round'; octx.lineJoin = 'round';
    const glow = ch.grey > 0.5 ? 'rgba(0,0,0,0)' : (ch.glowCol || (ch.red ? 'rgba(255,70,80,0.5)' : 'rgba(255,255,255,0.28)'));
    const SOFT = !!ch.soft; const sol = SOFT ? ol * 0.38 : ol;
    octx.shadowColor = glow; octx.shadowBlur = (ch.glowK || 0.3) * k; octx.fillStyle = SOFT ? base : OLC; octx.strokeStyle = octx.fillStyle; octx.lineWidth = sol * 2;
    for (const sh of shapes) if (sh.pts) { poly(sh.pts); if (SOFT) { octx.fillStyle = sh.col; octx.fill(); } else { octx.fill(); octx.stroke(); } }
    octx.fillStyle = SOFT ? base : OLC; octx.beginPath(); octx.arc(P.head.x, P.head.y, SOFT ? rHead : rHead + sol, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.shadowColor = 'rgba(0,0,0,0)';
    if (ch.backHair) { octx.save(); ch.backHair(P, rHead, k, ol); octx.restore(); }
    for (const sh of shapes) {
      if (sh.fn) { sh.fn(); continue; }
      if (sh.line) { octx.beginPath(); octx.moveTo(...sh.line[0]); octx.quadraticCurveTo(...sh.line[1], ...sh.line[2]); octx.strokeStyle = 'rgba(10,12,16,0.35)'; octx.lineWidth = sh.w; octx.stroke(); continue; }
      if (SOFT) { poly(sh.pts); octx.fillStyle = softGrad(sh.pts, sh.col); octx.fill(); continue; }
      poly(sh.pts); octx.strokeStyle = OLC; octx.lineWidth = ol * 2; octx.stroke(); octx.fillStyle = sh.col; octx.fill();
    }
    if (SOFT) {
      const hg = octx.createRadialGradient(P.head.x - rHead * 0.35, P.head.y - rHead * 0.4, rHead * 0.1, P.head.x, P.head.y, rHead * 1.05); hg.addColorStop(0, tone(base, 0.25)); hg.addColorStop(0.6, base); hg.addColorStop(1, tone(base, -0.22));
      octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = hg; octx.fill(); }
    else { octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead + ol, 0, 7); octx.fillStyle = DARK; octx.fill();
    octx.beginPath(); octx.arc(P.head.x, P.head.y, rHead, 0, 7); octx.fillStyle = base; octx.fill(); }
    if (ch.eyes) { const ex = P.head.x + (ch.eyeDir || 1) * rHead * 0.3; octx.fillStyle = ch.eyes; octx.shadowColor = ch.eyes; octx.shadowBlur = rHead * 0.8; for (const o of [-0.28, 0.28]) { octx.beginPath(); octx.ellipse(ex + o * rHead * 0.9, P.head.y - rHead * 0.1, rHead * 0.16, rHead * 0.09, 0, 0, 7); octx.fill(); } octx.shadowBlur = 0; }
    if (ch.chest) { const cx = lerp(P.neck.x, P.pel.x, 0.35), cy = lerp(P.neck.y, P.pel.y, 0.35); octx.font = `900 ${Math.round(0.13 * k)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#fff'; octx.shadowColor = '#fff'; octx.shadowBlur = 0.15 * k; octx.fillText(ch.chest, cx, cy); octx.shadowBlur = 0; }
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
    if (window.EXTRA) window.EXTRA(ch, P, rHead, k, ol);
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
// ================= KIT: shared helpers for the chase videos =================
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const kAt = q => HH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.max(0.2, q.w.distanceTo(camera.position)));
const V3 = new THREE.Vector3(), V4 = new THREE.Vector3(), V5 = new THREE.Vector3();
const win = (t, a, b, f = 0.2) => prog(t, a, a + f) * (1 - prog(t, b - f, b));
let T_ = 0;
const M = (c, r = 0.8, f = false, ex = {}) => std(c, r, 0, { flatShading: f, ...ex });
const MET = (c, r = 0.45, m = 0.7, ex = {}) => std(c, r, m, ex);
const EM = (c, k = 2) => std(c, 0.4, 0, { emissive: c, emissiveIntensity: k });
const TX = (w, h, f, rep) => { const t = canvasTex(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = 8; return t; };
const speck = (g, w, h, n, a = 0.2) => { for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
const cracks = (g, w, h, n, col) => { g.strokeStyle = col; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } };
const at = (mesh, x, y, z, sh = true) => { mesh.position.set(x, y, z); mesh.castShadow = sh; mesh.receiveShadow = true; scene.add(mesh); return mesh; };
const bx = (w, h, d, mat, x, y, z, sh = true) => at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, sh);
function cylBetween(a, b, r0, r1, mat, seg = 10, par = scene) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, seg), mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function instance(geo, mat, list, sh = false) { const im = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[4] || 0, p[3] || 0, p[5] || 0); const s = p[6] || 1; o.scale.set(s * (p[8] || 1), s * (p[7] || 1), s * (p[9] || 1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = sh; im.receiveShadow = true; scene.add(im); return im; }
const R = i => rnd(i * 1.37 + 0.11);
const UPV = new THREE.Vector3(0, 1, 0);
function ik2(a, b, l1, l2, pole, out) { const d = V4.copy(b).sub(a); let L = d.length(); const dir = d.divideScalar(L || 1); L = clamp(L, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = V5.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  out.copy(a).addScaledVector(dir, x).addScaledVector(p, h); return a.clone().addScaledVector(dir, L); }
function place(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.y = Math.max(0.01, a.distanceTo(b)); m.quaternion.setFromUnitVectors(UPV, V5.copy(b).sub(a).normalize()); }
function placeP(m, a, b, off, side) { place(m, a, b); m.scale.y *= 0.62; m.position.addScaledVector(side, off); }
const kf = (K, t, i = 1) => { for (let k = K.length - 2; k >= 0; k--) if (t >= K[k][0]) { const u = prog(t, K[k][0], K[k + 1][0]); return lerp(K[k][i], K[k + 1][i], u); } return K[0][i]; };
const TD = 1 / 120, TN = Math.ceil(41.5 / TD);
function smoothTable(fn, n = 24) { let a = new Float32Array(TN); for (let i = 0; i < TN; i++) a[i] = fn(i * TD); for (let pass = 0; pass < 2; pass++) { const b = Float32Array.from(a); for (let i = 0; i < TN; i++) { let s = 0, c = 0; for (let k = -n; k <= n; k++) { s += b[clamp(i + k, 0, TN - 1)]; c++; } a[i] = s / c; } } return a; }
const tb = (arr, t) => { const f = clamp(t, 0, 41.4) / TD, i = Math.floor(f); return lerp(arr[i], arr[Math.min(TN - 1, i + 1)], f - i); };
const arcY = (t, a, b, y0, y1, h) => { const u = prog(t, a, b); return lerp(y0, y1, u) + h * 4 * u * (1 - u); };
function gaitTable(xfn, stride) { const ph = new Float32Array(TN), sp = new Float32Array(TN); let p = 0; for (let i = 0; i < TN; i++) { const t = i * TD; const v = (xfn(t + TD) - xfn(t)) / TD; sp[i] = v; p += Math.abs(v) * TD / stride * Math.PI; ph[i] = p; } return { ph, sp }; }
// ---------- characters ----------
const hero = makeChar(true); hero.glowCol = 'rgba(255,55,70,0.65)'; hero.glowK = 0.4; hero.acc = 'hero'; setBulk(hero, 0.1);
let CREW = [], ALL = [hero];
function makeCrew(list) { CREW = list.map(o => { const c = makeChar(false); c.acc = o.acc; c.tagTxt = o.tag; c.glowCol = 'rgba(255,255,255,0.2)'; setBulk(c, o.bulk || 0.08); return c; }); ALL = [hero, ...CREW]; return CREW; }
function reset() { for (const c of ALL) { c.root.visible = false; c.grey = 0; c.tag = null; c.alpha = 1; c.clipY = null; c.prop = null; } }
const show = c => (c.root.visible = true, c);
function runAt(c, x, z, pose, fwd = [1, 0, 0], y) { show(c); applyPose(c, pose); standAt(c, [x, y === undefined ? gY(x) : y, z], fwd); }
function pelAt(c, p, pose, fwd = [1, 0, 0], up = [0, 1, 0]) { show(c); applyPose(c, pose); orient(c, fwd, up); pelvisAt(c, p); }
function handsAt(c, hand, pose, up) { show(c); applyPose(c, pose); const L = Math.hypot(up[0], up[1]); const u = [up[0] / L, up[1] / L, 0]; orient(c, [u[1], -u[0], 0], u); c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true);
  c.arms.L.hand.getWorldPosition(V3); c.arms.R.hand.getWorldPosition(V4); c.root.position.set(hand[0] - (V3.x + V4.x) / 2, hand[1] - (V3.y + V4.y) / 2, hand[2] - (V3.z + V4.z) / 2); }

// ---------- poses ----------
const JUMP = { lean: 0.3, head: -0.15, L: [1.25, -1.6, 0.08], R: [0.35, -0.5, 0.08], aL: [1.1, 0.35, 0.5, 0], aR: [-0.7, 0.25, 0.7, 0] };
const runPose = (ph, k = 1, tired = 0) => { const p = gaitPose(ph, true); p.lean = lerp(0.12, 0.3, k) + 0.15 * tired; p.head = -0.1 + 0.3 * tired; return p; };
const walkPose = ph => { const p = gaitPose(ph, false); p.head = 0.05 * Math.sin(ph * 0.5); return p; };
const HANG = (sw, k = 0) => ({ lean: 0.05 - 0.15 * sw, head: -0.25, py: 0, L: [0.35 + 0.55 * sw + 1.1 * k, -0.35 - 0.6 * (1 - sw) - 1.6 * k, 0.12], R: [0.15 + 0.4 * sw + 1.1 * k, -0.7 - 0.4 * (1 - sw) - 1.6 * k, 0.12], aL: [2.95, 0.12, 0.08, 0], aR: [2.95, 0.12, 0.12, 0] });
const FLY = u => ({ lean: 0.25, head: -0.3, L: [lerp(0.6, 0.9, u), -0.4, 0.12], R: [lerp(-0.1, 0.5, u), lerp(-0.9, -0.6, u), 0.12], aL: [lerp(2.6, 2.9, u), 0.25, 0.1, 0], aR: [lerp(2.4, 2.9, u), 0.25, 0.1, 0] });
const SCARED = t => ({ lean: -0.05 + 0.03 * Math.sin(t * 45), head: 0.3, L: [0.12, -0.3, 0.02], R: [0.12, -0.3, 0.02], aL: [0.45, 0.4, 2.45, 0], aR: [0.45, 0.4, 2.45, 0] });
const SHOCK = { lean: -0.15, head: -0.05, L: [0.15, -0.1, 0.14], R: [-0.1, 0, 0.14], aL: [0.4, 0.4, 2.1, 0], aR: [0.4, 0.4, 2.1, 0] };
const HIDE = t => ({ lean: 0.45, head: 0.15 + 0.03 * Math.sin(t * 30), L: [1.7, -2.4, 0.25], R: [1.7, -2.4, 0.25], aL: [1.0, 0.25, 2.1, 0], aR: [1.0, 0.25, 2.1, 0] });
const LOOKBACK = { lean: 0.05, head: -0.1, L: [0.1, -0.05, 0.12], R: [-0.05, 0, 0.12], aL: [0.2, 0.3, 0.3, 0], aR: [0.2, 0.3, 0.3, 0] };
const PRONE = { lean: 0, head: -0.4, L: [0.1, -0.3, 0.12], R: [-0.1, -0.6, 0.12], aL: [2.6, 0.35, 0.3, 0], aR: [2.3, 0.4, 0.4, 0] };
const SLIDE = { lean: -1.05, head: 0.5, L: [1.45, -0.05, 0.12], R: [1.15, -0.75, 0.12], aL: [-0.3, 0.6, 0.3, 0], aR: [0.3, 0.3, 0.4, 0] };
const SLED_P = t => ({ lean: -0.3, head: 0.15, L: [1.5, -0.15, 0.2], R: [1.45, -0.35, 0.2], aL: [0.3, 1.25 + 0.15 * Math.sin(t * 9), 0.3, 0], aR: [0.3, 1.2 + 0.15 * Math.sin(t * 9 + 2), 0.3, 0] });
const SKID = { lean: -0.38, head: 0.1, L: [0.75, -0.15, 0.14], R: [-0.25, -0.35, 0.14], aL: [1.6, 0.9, 0.2, 0], aR: [2.2, 0.6, 0.3, 0] };
const EDGE_LOOK = t => ({ lean: 0.18, head: 0.65, L: [0.02, -0.05, 0.12], R: [-0.08, -0.1, 0.12], aL: [0.4, 0.75 + 0.05 * Math.sin(t * 7), 0.25, 0], aR: [0.4, 0.75 + 0.05 * Math.sin(t * 7 + 1), 0.25, 0] });
const BACKED = t => ({ lean: -0.2 + 0.02 * Math.sin(t * 30), head: -0.15, L: [-0.15, -0.1, 0.16], R: [0.2, -0.1, 0.16], aL: [0.6, 0.6, 0.4, 0], aR: [0.6, 0.6, 0.4, 0] });
const SPOT = { lean: -0.12, head: -0.55, L: [0.05, -0.1, 0.14], R: [-0.05, 0, 0.14], aL: [0.3, 0.4, 0.3, 0], aR: [2.4, 0.2, 0.1, 0] };
const CROUCHJ = { lean: 0.55, head: -0.35, py: -0.12, L: [0.95, -1.5, 0.14], R: [0.95, -1.5, 0.14], aL: [-0.6, 0.2, 0.3, 0], aR: [-0.6, 0.2, 0.3, 0] };
const TUCK = { lean: 0.5, head: 0.2, L: [2.0, -2.3, 0.15], R: [2.0, -2.3, 0.15], aL: [1.2, 0.2, 0.2, 0], aR: [1.2, 0.2, 0.2, 0] };
const DIVE = { lean: 0, head: 0, L: [0, 0, 0.04], R: [0, 0, 0.04], aL: [3.05, 0.08, 0, 0], aR: [3.05, 0.08, 0, 0] };
const SWIM = t => ({ lean: 0.2, head: -0.2, L: [0.4 * Math.sin(t * 8), -0.4, 0.12], R: [-0.4 * Math.sin(t * 8), -0.4, 0.12], aL: [1.6 + 0.9 * Math.sin(t * 6), 0.4, 0.4, 0], aR: [1.6 - 0.9 * Math.sin(t * 6), 0.4, 0.4, 0] });
const CLIMB = u => ({ lean: lerp(0.9, 0.05, u), head: lerp(-0.4, -0.1, u), L: [lerp(1.5, 0, u), lerp(-1.8, 0, u), 0.14], R: [lerp(0.3, 0, u), lerp(-0.6, 0, u), 0.14], aL: [lerp(1.4, 0.1, u), 0.3, 0.3, 0], aR: [lerp(1.4, 0.1, u), 0.3, 0.3, 0] });
const FIST = t => ({ lean: -0.08, head: -0.35, L: [0.12, -0.05, 0.16], R: [-0.08, 0, 0.16], aL: [0.15, 0.3, 0.5, 0], aR: [0.25, 2.75, 0.1, 0.25 + 0.05 * Math.sin(t * 3)] });

const SKATE_P = t => ({ lean: 0.12, head: -0.05, L: [0.6, -1.05, 0.34], R: [0.55, -1.0, 0.34], aL: [0.5, 1.35 + 0.1 * Math.sin(t * 7), 0.4, 0], aR: [0.45, 1.3 + 0.1 * Math.sin(t * 7 + 2), 0.4, 0] });
const LADDER = ph => { const s = Math.sin(ph); return { lean: 0.15, head: -0.45, L: [1.0 + 0.55 * s, -1.4 - 0.5 * s, 0.12], R: [1.0 - 0.55 * s, -1.4 + 0.5 * s, 0.12], aL: [2.65 + 0.25 * s, 0.15, 0.5 - 0.35 * s, 0], aR: [2.65 - 0.25 * s, 0.15, 0.5 + 0.35 * s, 0] }; };
const SURF = t => ({ lean: 0.22, head: -0.15, L: [0.65, -0.95, 0.3], R: [0.6, -0.9, 0.3], aL: [0.5, 1.45 + 0.08 * Math.sin(t * 6), 0.3, 0], aR: [0.5, 1.4 + 0.08 * Math.sin(t * 6 + 2), 0.3, 0] });
const LOOKUP = t => ({ lean: -0.25, head: -0.7, L: [0.1, -0.15, 0.15], R: [-0.05, -0.1, 0.15], aL: [0.6, 0.5, 2.0 + 0.05 * Math.sin(t * 40), 0], aR: [0.6, 0.5, 2.0 + 0.05 * Math.sin(t * 40 + 1), 0] });
const PHONE = ph => { const p = gaitPose(ph, false); p.head = 0.35; p.aR = [1.1, 0.25, 1.7, 0]; return p; };
const CRAWL = ph => { const s = Math.sin(ph); return { lean: 1.3, head: -0.9, py: -0.55, L: [1.5 + 0.3 * s, -2.0, 0.2], R: [1.5 - 0.3 * s, -2.0, 0.2], aL: [1.5 + 0.35 * s, 0.25, 0.3, 0], aR: [1.5 - 0.35 * s, 0.25, 0.3, 0] }; };
const BALANCE = t => ({ lean: 0.1, head: -0.3, L: [0.2 + 0.15 * Math.sin(t * 9), -0.25, 0.04], R: [-0.15 - 0.15 * Math.sin(t * 9), -0.2, 0.04], aL: [0.2, 1.5 + 0.2 * Math.sin(t * 3), 0.2, 0], aR: [0.2, 1.5 - 0.2 * Math.sin(t * 3), 0.2, 0] });
const STUCK = t => ({ lean: 0.1 + 0.05 * Math.sin(t * 13), head: 0.1, L: [0.3, -0.4, 0.3], R: [-0.2, -0.2, 0.3], aL: [1.4 + 0.3 * Math.sin(t * 17), 1.0, 0.5, 0], aR: [2.3 + 0.3 * Math.sin(t * 15 + 1), 0.6, 0.4, 0] });
const THROW = u => ({ lean: lerp(-0.2, 0.35, u), head: -0.1, L: [lerp(-0.2, 0.5, u), -0.3, 0.12], R: [lerp(0.4, -0.3, u), -0.2, 0.12], aL: [0.6, 0.5, 0.4, 0], aR: [lerp(2.9, 0.9, u), 0.3, lerp(1.6, 0.1, u), 0] });
const SITP = { lean: -0.1, head: -0.1, L: [1.5, -1.5, 0.15], R: [1.5, -1.6, 0.15], aL: [0.6, 0.4, 0.6, 0], aR: [0.6, 0.4, 0.6, 0] };
const COWER = t => ({ lean: 0.9, head: 0.4, py: -0.35, L: [1.9, -2.4, 0.3], R: [1.9, -2.4, 0.3], aL: [2.0, 0.3, 2.2 + 0.05 * Math.sin(t * 30), 0], aR: [2.0, 0.3, 2.2 + 0.05 * Math.sin(t * 30 + 1), 0] });
const PARA = t => ({ lean: 0.0, head: -0.2, L: [0.3 + 0.1 * Math.sin(t * 4), -0.4, 0.1], R: [0.1 - 0.1 * Math.sin(t * 4), -0.3, 0.1], aL: [2.9, 0.35, 0.15, 0], aR: [2.9, 0.35, 0.15, 0] });
// ---------- accessories ----------
window.EXTRA = (c, P, r, k, ol) => { octx.save(); octx.strokeStyle = DARK; octx.lineWidth = ol; octx.lineJoin = 'round'; const H0 = P.head; const fr = scr(c.neck, 0.3, 0.17, 0), bk = scr(c.neck, -0.3, 0.17, 0); const fdx = fr.x - H0.x, fdy = fr.y - H0.y, fl = Math.hypot(fdx, fdy) || 1, fx_ = fdx / fl, fy_ = fdy / fl;
  const g = c.grey || 0; const col = (a, b) => g > 0.5 ? b : a;
  if (c.acc === 'hero') { octx.fillStyle = RED; octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.2, Math.PI * 1.08, Math.PI * 1.92); octx.lineTo(H0.x + r * 0.9, H0.y - r * 0.18); octx.arc(H0.x, H0.y, r * 0.93, Math.PI * 1.9, Math.PI * 1.1, true); octx.closePath(); octx.fill(); octx.stroke();
    const bx = H0.x - fx_ * r * 0.95, by = H0.y - fy_ * r * 0.95 - r * 0.35; const ph = T_ * 18; octx.beginPath(); octx.moveTo(bx, by); octx.quadraticCurveTo(bx - fx_ * r * 0.8, by + r * 0.25 * Math.sin(ph), bx - fx_ * r * 1.5, by + r * 0.2 + r * 0.3 * Math.sin(ph + 1)); octx.lineTo(bx - fx_ * r * 1.35, by + r * 0.5 + r * 0.3 * Math.sin(ph + 1)); octx.quadraticCurveTo(bx - fx_ * r * 0.7, by + r * 0.45, bx, by + r * 0.2); octx.closePath(); octx.fill(); octx.stroke(); }
  if (c.acc === 'hat') { octx.fillStyle = col('#d6bd84', '#8a8a86'); octx.beginPath(); octx.ellipse(H0.x, H0.y - r * 0.45, r * 1.45, r * 0.26, 0, 0, 7); octx.fill(); octx.stroke(); octx.beginPath(); octx.arc(H0.x, H0.y - r * 0.5, r * 0.82, Math.PI, 0); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = col('#6a4a2a', '#555'); octx.fillRect(H0.x - r * 0.8, H0.y - r * 0.68, r * 1.6, r * 0.16); }
  if (c.acc === 'glasses') { const cx = H0.x + fx_ * r * 0.55, cy = H0.y - r * 0.1; octx.fillStyle = 'rgba(180,220,255,.55)'; octx.lineWidth = Math.max(2, ol * 0.7); for (const s of [-1, 1]) { octx.beginPath(); octx.arc(cx + s * r * 0.3 * Math.abs(fy_ * 0 + 1) * (Math.abs(fx_) < 0.5 ? 1 : 0.55), cy, r * 0.24, 0, 7); octx.fill(); octx.stroke(); }
    octx.fillStyle = col('#3a5a8a', '#666'); octx.beginPath(); octx.roundRect(P.neck.x - fx_ * r * 1.1 - r * 0.45, P.neck.y + r * 0.3, r * 0.9, r * 1.3, r * 0.2); octx.globalAlpha = 0; octx.fill(); octx.globalAlpha = 1; }
  if (c.acc === 'cap') { octx.fillStyle = col('#3a7a3a', '#777'); octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, Math.PI * 1.05, Math.PI * 1.95); octx.closePath(); octx.fill(); octx.stroke(); octx.beginPath(); octx.ellipse(H0.x + fx_ * r * 0.9, H0.y - r * 0.2, r * 0.6, r * 0.13, Math.atan2(fy_, fx_) * 0.3, 0, 7); octx.fill(); octx.stroke(); }
  if (c.acc === 'hair') { octx.fillStyle = col('#3a2416', '#555'); octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, Math.PI * 1.0, Math.PI * 2.0); octx.closePath(); octx.fill(); octx.stroke(); const bx = H0.x - fx_ * r * 0.9, by = H0.y - r * 0.2; octx.beginPath(); octx.ellipse(bx - fx_ * r * 0.45, by + r * 0.35, r * 0.25, r * 0.55, -fx_ * 0.6, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = col('#e8c23a', '#999'); octx.fillRect(H0.x - r * 0.95, H0.y - r * 0.42, r * 1.9, r * 0.15); }
  octx.restore(); };


// ---------- generic 2D fx ----------
let fx = [];
const tagFx = (c, t, a, b, x, y, z) => { if (t > a && t < b) fx.push(['tag', c.tagTxt, x, y, z, win(t, a, b, 0.15)]); };
const FXK = {};
FXK.tag = (f, t) => { const [, s, x, y, z, a] = f; const q = scrW(x, y, z); if (q.z > 1) return; octx.save(); octx.globalAlpha = a; text(s, q.x, q.y - 46, 34, 900, '#fff', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.strokeStyle = 'rgba(255,255,255,.85)'; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y - 24); octx.lineTo(q.x, q.y); octx.stroke(); octx.restore(); };
FXK.dust = (f, t) => { const [, x, y, z, t0, s = 1, col = '150,140,140'] = f; const tt = t - t0; if (tt < 0 || tt > 1.6) return; octx.save(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; const r = (0.5 + tt * 2.2) * s; const q = scrW(x + Math.cos(a) * r, y + 0.2 + tt * 0.7 * s, z + Math.sin(a) * r); if (q.z > 1) continue; const k = kAt(q); const rr = (0.4 + tt * 1.0) * k * s; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr); gr.addColorStop(0, `rgba(${col},${0.32 * (1 - tt / 1.6)})`); gr.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = gr; octx.fillRect(q.x - rr, q.y - rr, 2 * rr, 2 * rr); } octx.restore(); };
FXK.burst = (f, t) => { const [, x, y, z, t0, n = 40, col = '#ffd070', s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 0.9) return; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, e = rnd(i + 1) * 3.14, v = (3 + rnd(i + 2) * 6) * s; const px = x + Math.cos(a) * Math.sin(e) * v * tt, py = y + Math.cos(e) * v * tt * 0.8 + 2 * tt - 7 * tt * tt, pz = z + Math.sin(a) * Math.sin(e) * v * tt; const q = scrW(px, py, pz); if (q.z > 1) continue; const q2 = scrW(px - Math.cos(a) * Math.sin(e) * v * 0.03, py - 0.03 * v, pz); octx.globalAlpha = 1 - tt / 0.9; octx.strokeStyle = col; octx.lineWidth = 3; octx.beginPath(); octx.moveTo(q.x, q.y); octx.lineTo(q2.x, q2.y); octx.stroke(); } octx.restore(); };
FXK.debris = (f, t) => { const [, x, y, z, t0, n = 24, s = 1, cols = ['#5a5e64', '#8a8e94', '#3a3c40', '#7a6a50']] = f; const tt = t - t0; if (tt < 0 || tt > 1.8) return; octx.save(); for (let i = 0; i < n; i++) { const a = rnd(i + 9) * 6.28, v = (1.5 + rnd(i + 10) * 3) * s, vy = (2 + rnd(i + 11) * 4) * s; const yy = y + vy * tt - 9 * tt * tt; const q = scrW(x + Math.cos(a) * v * tt, yy, z + Math.sin(a) * v * tt); if (q.z > 1) continue; const k = kAt(q); const r = (0.04 + 0.08 * rnd(i + 12)) * k * s; octx.save(); octx.translate(q.x, q.y); octx.rotate(tt * 8 + i); octx.globalAlpha = 1 - tt / 1.8; octx.fillStyle = cols[i % cols.length]; octx.fillRect(-r, -r * 0.6, 2 * r, 1.2 * r); octx.restore(); } octx.restore(); };
FXK.splash = (f, t) => { const [, x, y, z, t0, s = 1] = f; const tt = t - t0; if (tt < 0 || tt > 1.6) return; octx.save(); for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.28, v = (1 + rnd(i + 1) * 3) * s, vy = (3 + rnd(i + 2) * 5) * s; const yy = y + vy * tt - 9 * tt * tt; if (yy < y - 0.1) continue; const q = scrW(x + Math.cos(a) * v * tt * 0.6, yy, z + Math.sin(a) * v * tt * 0.6); if (q.z > 1) continue; const k = kAt(q); octx.globalAlpha = 0.9 * (1 - tt / 1.6); octx.fillStyle = '#eef8ff'; octx.beginPath(); octx.arc(q.x, q.y, Math.max(2, (0.03 + 0.03 * rnd(i + 4)) * k), 0, 7); octx.fill(); }
  octx.strokeStyle = 'rgba(240,250,255,.8)'; octx.lineWidth = 3; for (let j = 0; j < 3; j++) { const p = tt * 0.9 - j * 0.15; if (p < 0 || p > 1) continue; const q = scrW(x, y + 0.02, z); const k = kAt(q); octx.globalAlpha = 1 - p; octx.beginPath(); octx.ellipse(q.x, q.y, (0.3 + 2.2 * p) * s * k, (0.1 + 0.6 * p) * s * k, 0, 0, 7); octx.stroke(); } octx.restore(); };
FXK.motes = (f, t) => { const [, c1 = '#ffd8b0', c2 = '#b8f0ff', n = 36, vy = 30] = f; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = (rnd(i) * W + Math.sin(t * 0.5 + i) * 40 + t * 14) % W, y = ((rnd(i + 1) * H + t * vy * (0.5 + rnd(i + 3))) % H + H) % H; octx.globalAlpha = 0.18 + 0.2 * Math.sin(t * 2 + i); octx.fillStyle = i % 4 ? c1 : c2; octx.beginPath(); octx.arc(x, y, 1.5 + 2 * rnd(i + 2), 0, 7); octx.fill(); } octx.restore(); };
FXK.speed = (f, t) => { const a = f[1]; if (a <= 0) return; octx.save(); octx.strokeStyle = 'rgba(255,255,255,.35)'; octx.lineWidth = 3; for (let i = 0; i < 18; i++) { const y = rnd(i) * H, x = ((rnd(i + 1) * W - t * 2400 * (0.6 + rnd(i + 2))) % W + W) % W; octx.globalAlpha = a * (0.3 + 0.5 * rnd(i + 3)); octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + 160 + 120 * rnd(i + 4), y); octx.stroke(); } octx.restore(); };
FXK.glow = (f, t) => { const [, x, y, z, r, col, a = 1] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); const rr = r * k; octx.save(); octx.globalCompositeOperation = 'lighter'; octx.globalAlpha = a; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = gr; octx.fillRect(q.x - rr, q.y - rr, 2 * rr, 2 * rr); octx.restore(); };
FXK.shadow = (f, t) => { const [, x, y, z, a, s] = f; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalAlpha = a; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, s * k); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = gr; octx.beginPath(); octx.ellipse(q.x, q.y, s * k, s * k * 0.45, 0, 0, 7); octx.fill(); octx.restore(); };
FXK.flame = (f, t) => { const [, x, y, z, s = 1, a = 1] = f; octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const p = (t * 1.6 + rnd(i)) % 1; const q = scrW(x + (rnd(i + 1) - 0.5) * 0.5 * s + Math.sin(t * 9 + i) * 0.05 * s, y + p * 0.9 * s, z + (rnd(i + 2) - 0.5) * 0.3 * s); if (q.z > 1) continue; const k = kAt(q); const r = (0.22 * (1 - p) + 0.05) * k * s; const gr = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); gr.addColorStop(0, `rgba(255,230,150,${0.8 * a * (1 - p)})`); gr.addColorStop(0.5, `rgba(255,120,30,${0.5 * a * (1 - p)})`); gr.addColorStop(1, 'rgba(255,60,0,0)'); octx.fillStyle = gr; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); } octx.restore(); };
FXK.birds = (f, t) => { const t0 = f[1]; const tt = t - t0; if (tt < 0 || tt > 2.5) return; octx.save(); octx.strokeStyle = f[2] || '#1a1a14'; octx.lineWidth = 4; for (let i = 0; i < 12; i++) { const x = W * (0.1 + 0.8 * rnd(i)) + (rnd(i + 2) - 0.3) * tt * 400, y = H * (0.45 + 0.1 * rnd(i + 1)) - tt * (300 + 250 * rnd(i + 3)); const fl = Math.sin(tt * 20 + i) * 12; const s = 14 + 8 * rnd(i + 4); octx.beginPath(); octx.moveTo(x - s, y - fl); octx.quadraticCurveTo(x - s * 0.4, y - 6, x, y); octx.quadraticCurveTo(x + s * 0.4, y - 6, x + s, y - fl); octx.stroke(); } octx.restore(); };
function drawFx(t) { for (const f of fx) { const k = FXK[f[0]]; if (k) k(f, t); } }

// ---------- UI ----------
function pill(label, y, col, alpha = 1, scale = 1, fs = 52) { if (alpha <= 0) return; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale); octx.font = `900 ${fs}px ${FONT}`; octx.letterSpacing = '4px'; const w = octx.measureText(label).width + 80;
  octx.fillStyle = 'rgba(6,6,8,.88)'; octx.strokeStyle = col || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (col) { octx.shadowColor = col; octx.shadowBlur = 26; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = col || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
// danger meter: d = distance in metres, range = distance at which the bar is empty, icon(col) draws at origin
function meter(t, y, a, d, range, label, icon) { if (a <= 0) return; const s = clamp(1 - d / range); const col = s < 0.45 ? '#ffc83a' : '#ff2a3d'; const blink = s > 0.8 ? 0.55 + 0.45 * Math.sin(t * 22) : 1; const w = 420, x0 = W / 2 - w / 2 + 20;
  octx.save(); octx.globalAlpha = a; octx.fillStyle = 'rgba(0,0,0,.65)'; octx.strokeStyle = 'rgba(255,255,255,.5)'; octx.lineWidth = 2; octx.beginPath(); octx.roundRect(x0, y - 14, w, 28, 14); octx.fill(); octx.stroke();
  octx.globalAlpha = a * blink; octx.fillStyle = col; octx.shadowColor = col; octx.shadowBlur = 16; octx.beginPath(); octx.roundRect(x0 + 3, y - 11, Math.max(22, (w - 6) * s), 22, 11); octx.fill(); octx.restore();
  octx.save(); octx.globalAlpha = a; octx.translate(x0 - 44, y); octx.fillStyle = col; octx.strokeStyle = col; icon(col); octx.restore();
  text(`${label} ${Math.round(d)} M`, x0 + w + 22, y + 1, 24, 900, col, 3, a, 'left', 'rgba(0,0,0,.9)'); }
function cap(s, a, y, col = '#fff', size = 48) { if (a > 0) text(s, W / 2, y, size, 900, col, 3, a, 'center', col === RED ? REDA(.85) : 'rgba(0,0,0,.95)'); }
// standard frame pieces
function frameBegin(t) { T_ = t; octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); }
function render3D(cam, shk, bl = 0.45) { const kk = Math.floor(T_ * 60); ensureSize(H); camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.position.set(cam.cp[0] + (rnd(kk) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  HH = H; OFFY = 0; if (window.BG2D) return; bloom.strength = bl; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); }
function drawChars(t) { const vis = ALL.filter(c => c.root.visible && c.alpha > 0.01); drawSticks(vis.filter(c => c.clipY == null), null, t);
  for (const c of vis.filter(c => c.clipY != null)) { c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(V3); const e = scrW(V3.x, c.clipY, V3.z); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks([c], null, t); octx.restore(); } }
function vignette(k = 0.55) { const v = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${k})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
function lowPoint(t, a, b) { if (t > a && t < b) { const bu = prog(t, b - 2.3, b); overlay('#000', 0.12 * prog(t, a, a + 1.5)); const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.45 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); } }
function topShade() { const tg = octx.createLinearGradient(0, 0, 0, 620); tg.addColorStop(0, 'rgba(0,0,0,.6)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = tg; octx.fillRect(0, 0, W, 620); }
function frameEnd(t, flashes) { overlay('#fff', flashes); overlay('#000', Math.max(prog(t, 39.2, 40), t < 0.08 ? 1 - t / 0.08 : 0));
  octx.save(); octx.globalAlpha = window.GRAINK || 0.05; octx.globalCompositeOperation = 'overlay'; const kn = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kn) * 300, -rnd(kn + 1) * 500, W * 1.5, H * 1.5); octx.restore(); }
function survivorsPill(t, hy, n, drops, finalLabel, tFinal, D2) { const lastDrop = drops.filter(x => x <= t).pop() || -9;
  if (t < D2) pill(`SURVIVORS: ${n}`, hy, n <= 1 ? RED : null, prog(t, 0.05, 0.3), 1 + 0.18 * pulse(t, lastDrop, 0.3) + 0.12 * pulse(t, 5, 0.3), 46);
  else pill(finalLabel, hy, RED, prog(t, tFinal, tFinal + 0.3), lerp(1.35, 1, easeOut(prog(t, tFinal, tFinal + 0.35))), 50); }
// ---------- creature gait from a body path: legs [{ox, oz, ph}] in body space (x fwd, z right) ----------
function makeGait(bodyFn, legs, S, sw = 0.4) {
  const D = new Float32Array(TN), SP = new Float32Array(TN); let d = 0, p = bodyFn(0);
  for (let i = 0; i < TN; i++) { const q = bodyFn(i * TD); const dd = Math.hypot(q.x - p.x, q.z - p.z); d += dd; D[i] = d; SP[i] = dd / TD; p = q; }
  const tAtD = dd => { if (dd <= 0) return 0; let lo = 0, hi = TN - 1; if (dd >= D[hi]) return hi * TD; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (D[m] < dd) lo = m; else hi = m; } return hi * TD; };
  const anchor = (dd, L) => { const b = bodyFn(tAtD(dd)); const c = Math.cos(b.ry), s = Math.sin(b.ry); return [b.x + L.ox * c + L.oz * s, b.z - L.ox * s + L.oz * c]; };
  return { D, SP, foot(t, i) { const L = legs[i]; const dd = tb(D, t); const c = dd / S + L.ph; const k = Math.floor(c), f = c - k; const st = 1 - sw;
    const plant = kk => anchor((kk + st / 2 - L.ph) * S, L);
    if (f < st) { const p = plant(k); return { x: p[0], z: p[1], lift: 0, u: 0 }; }
    const u = (f - st) / sw, a = plant(k), b = plant(k + 1), e = ease(u); const spd = clamp(tb(SP, t) / 1.5);
    return { x: lerp(a[0], b[0], e), z: lerp(a[1], b[1], e), lift: Math.sin(Math.PI * u) * spd, u }; } };
}
const beamFx = (x0, y0, z0, x1, y1, z1, a, col = '255,240,200', w = 1.2) => fx.push(['beam', x0, y0, z0, x1, y1, z1, a, col, w]);
FXK.beam = (f, t) => { const [, x0, y0, z0, x1, y1, z1, a, col, wd] = f; const q0 = scrW(x0, y0, z0), q1 = scrW(x1, y1, z1); if (q0.z > 1 || q1.z > 1 || a <= 0) return; const k1 = kAt(q1); const dx = q1.x - q0.x, dy = q1.y - q0.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w1 = wd * k1;
  octx.save(); octx.globalCompositeOperation = 'lighter'; const gr = octx.createLinearGradient(q0.x, q0.y, q1.x, q1.y); gr.addColorStop(0, `rgba(${col},${0.32 * a})`); gr.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = gr; octx.beginPath(); octx.moveTo(q0.x + nx * 4, q0.y + ny * 4); octx.lineTo(q1.x + nx * w1, q1.y + ny * w1); octx.lineTo(q1.x - nx * w1, q1.y - ny * w1); octx.lineTo(q0.x - nx * 4, q0.y - ny * 4); octx.closePath(); octx.fill(); octx.restore(); };
// ================= MYTH CROWD: 15 run from a mythical beast, 14 fall, 1 survives (40 s) =================
// scene.js must define: MONSTER (string), CAST (15 entries, last = winner), WORLD(t) -> cam, optional HOOKS
const D1 = 5, D2 = 33;
const ELIM = [5.0, 6.8, 8.6, 10.4, 12.2, 14.0, 15.8, 17.6, 19.4, 21.2, 23.0, 24.8, 26.6, 30.0];
const VC = 5.0;
const CX = t => VC * t;                       // crowd centre x (runners run toward +x, toward the camera)
const gY = x => 0;
const blob = (par, sx, sy, sz, x, y, z, mat, d = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, d), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
const HOMES = [[-2.5, -1.5], [1.5, 1.7], [-0.9, 2.1], [0.7, -1.9], [-3.1, 0.8], [2.2, -0.7], [-1.9, -0.3], [1.0, 0.8], [-2.4, 1.8], [1.7, -2.1], [-0.6, -1.2], [2.6, 0.3], [-3.0, -2.0], [0.1, 1.5], [0.9, -0.9]];
let fx2 = [];   // fx drawn above the stickmen
const say = (c, s, a = 1, col = '#fff') => { if (a > 0.01) fx2.push(['say', c, s, a, col]); };
FXK.say = (f, t) => { const [, c, s, a, col] = f; if (!c.root.visible) return; const q = scr(c.neck, 0, 0.17, 0); if (q.z > 1) return; const k = kAt(q); const x = q.x + 0.25 * k, y = q.y - 0.42 * k;
  octx.save(); octx.globalAlpha = a; octx.font = `900 ${Math.round(clamp(0.13 * k, 24, 40))}px ${FONT}`; const w = octx.measureText(s).width + 26, h = clamp(0.13 * k, 24, 40) * 1.5;
  octx.fillStyle = col === '#fff' ? 'rgba(255,255,255,.95)' : col; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.beginPath(); octx.roundRect(x - 10, y - h / 2, w, h, h / 2); octx.moveTo(x + 6, y + h / 2 - 2); octx.lineTo(x - 8, y + h / 2 + 14); octx.lineTo(x + 22, y + h / 2 - 2); octx.fill(); octx.stroke();
  octx.fillStyle = '#0a0a0c'; octx.textBaseline = 'middle'; octx.fillText(s, x + 3, y + 1); octx.restore(); };
FXK.notes = (f, t) => { const [, x, y, z, a = 1, col = '#ff9ad8', n = 6] = f; octx.save(); for (let i = 0; i < n; i++) { const p = (t * 0.6 + rnd(i + 3)) % 1; const q = scrW(x + Math.sin(t * 2 + i) * 0.4 + (rnd(i) - 0.5) * 1.2, y + p * 2.2, z + (rnd(i + 1) - 0.5)); if (q.z > 1) continue; const k = kAt(q);
  octx.globalAlpha = a * Math.sin(p * Math.PI); octx.fillStyle = col; octx.strokeStyle = DARK; octx.lineWidth = 3; octx.shadowColor = col; octx.shadowBlur = 14; const s = clamp(0.16 * k, 10, 60);
  octx.beginPath(); octx.ellipse(q.x, q.y, s * 0.36, s * 0.27, -0.4, 0, 7); octx.fill(); octx.stroke(); octx.fillRect(q.x + s * 0.26, q.y - s * 1.1, s * 0.1, s * 1.1); if (i % 2) octx.fillRect(q.x + s * 0.26, q.y - s * 1.1, s * 0.5, s * 0.12); } octx.restore(); };
FXK.zzz = (f, t) => { const [, x, y, z, a = 1] = f; for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; const q = scrW(x + p * 0.6, y + p * 1.2, z); if (q.z > 1) continue; const k = kAt(q); text('Z', q.x, q.y, clamp((0.15 + 0.2 * p) * k, 14, 90), 900, '#cfe0ff', 0, a * Math.sin(p * Math.PI), 'center', 'rgba(0,0,0,.9)'); } };
FXK.coins = (f, t) => { const [, x, y, z, t0, n = 16] = f; const d = t - t0; if (d < 0 || d > 1.6) return; octx.save(); for (let i = 0; i < n; i++) { const vx = (rnd(i) - 0.5) * 3, vy = 2 + rnd(i + 1) * 3, vz = (rnd(i + 2) - 0.5) * 2; const yy = y + vy * d - 4.9 * d * d; if (yy < 0) continue;
  const q = scrW(x + vx * d, yy, z + vz * d); if (q.z > 1) continue; const k = kAt(q); const r = clamp(0.05 * k, 3, 20); octx.fillStyle = '#ffcf3a'; octx.strokeStyle = '#7a5208'; octx.lineWidth = 2; octx.shadowColor = '#ffcf3a'; octx.shadowBlur = 10; octx.beginPath(); octx.ellipse(q.x, q.y, r * Math.abs(Math.cos(t * 9 + i)) + 1, r, 0, 0, 7); octx.fill(); octx.stroke(); } octx.restore(); };
FXK.poof = (f, t) => { const [, x, y, z, t0, col = '200,200,200', s = 1] = f; const d = t - t0; if (d < 0 || d > 1.2) return; octx.save(); for (let i = 0; i < 14; i++) { const a = rnd(i) * 6.28; const r = (0.2 + d * 1.6 * (0.5 + rnd(i + 1))) * s; const q = scrW(x + Math.cos(a) * r, y + Math.abs(Math.sin(a)) * r * 0.8, z + Math.sin(a) * r * 0.4); if (q.z > 1) continue; const k = kAt(q);
  octx.globalAlpha = 0.6 * (1 - d / 1.2); octx.fillStyle = `rgb(${col})`; octx.beginPath(); octx.arc(q.x, q.y, (0.15 + 0.25 * d) * k * s, 0, 7); octx.fill(); } octx.restore(); };
function drawFx2(t) { for (const f of fx2) { const k = FXK[f[0]]; if (k) k(f, t); } }

// ---------- held props (c.prop) ----------
const PROPS = {};
const handDir = (P, s = 'R') => { const h = P['h' + s], e = P['e' + s]; const dx = h.x - e.x, dy = h.y - e.y, L = Math.hypot(dx, dy) || 1; return [h, dx / L, dy / L]; };
const olStroke = (ol, w) => { octx.strokeStyle = DARK; octx.lineWidth = w; };
PROPS.bag = (c, P, r, k, ol) => { const h = P.hR; const s = r * (c.bagK || 1.4); octx.fillStyle = c.grey > 0.5 ? '#8a8578' : '#c99a3a'; olStroke(ol, ol); octx.beginPath(); octx.moveTo(h.x - s * 0.25, h.y); octx.quadraticCurveTo(h.x - s * 1.1, h.y + s * 1.4, h.x, h.y + s * 1.6); octx.quadraticCurveTo(h.x + s * 1.1, h.y + s * 1.4, h.x + s * 0.25, h.y); octx.closePath(); octx.fill(); octx.stroke();
  octx.fillStyle = '#ffd84a'; octx.font = `900 ${Math.round(s * 0.8)}px ${FONT}`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; if (c.grey < 0.5) octx.fillText('$', h.x, h.y + s * 0.95); };
PROPS.shield = (c, P, r, k, ol) => { const h = P.hL; const s = r * 1.25; const g = octx.createRadialGradient(h.x - s * 0.3, h.y - s * 0.3, 0, h.x, h.y, s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#cfe6ff'); g.addColorStop(1, '#7a9ac0'); octx.fillStyle = g; octx.shadowColor = '#cfe6ff'; octx.shadowBlur = s * 0.6; olStroke(ol, ol * 1.4);
  octx.beginPath(); octx.arc(h.x, h.y, s, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.stroke(); octx.strokeStyle = '#c9a24a'; octx.lineWidth = ol * 0.8; octx.beginPath(); octx.arc(h.x, h.y, s * 0.86, 0, 7); octx.stroke(); };
PROPS.torch = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); const L = r * 2.2; const tx = h.x + dx * L * 0.4 - dy * 0, ty = h.y - L; olStroke(ol, r * 0.34 + ol); octx.beginPath(); octx.moveTo(h.x, h.y + r * 0.6); octx.lineTo(tx, ty); octx.stroke(); octx.strokeStyle = '#7a4a24'; octx.lineWidth = r * 0.3; octx.stroke();
  if (c.grey < 0.5) { octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const p = (T_ * 2 + i / 5) % 1; const g = octx.createRadialGradient(tx, ty - p * r * 1.4, 0, tx, ty - p * r * 1.4, r * (0.9 - 0.6 * p)); g.addColorStop(0, `rgba(255,230,150,${0.9 * (1 - p)})`); g.addColorStop(0.6, `rgba(255,120,30,${0.6 * (1 - p)})`); g.addColorStop(1, 'rgba(255,60,0,0)'); octx.fillStyle = g; octx.fillRect(tx - r * 2, ty - r * 3, r * 4, r * 4); } octx.restore(); } };
PROPS.sword = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); const L = r * 4.2; olStroke(ol, r * 0.3 + ol); octx.beginPath(); octx.moveTo(h.x - dx * r * 0.3, h.y - dy * r * 0.3); octx.lineTo(h.x + dx * L, h.y + dy * L); octx.stroke(); octx.strokeStyle = c.grey > 0.5 ? '#8a8e94' : '#e8eef6'; octx.lineWidth = r * 0.3; octx.stroke();
  octx.strokeStyle = DARK; octx.lineWidth = r * 0.22; octx.beginPath(); octx.moveTo(h.x + dy * r * 0.5, h.y - dx * r * 0.5); octx.lineTo(h.x - dy * r * 0.5, h.y + dx * r * 0.5); octx.stroke(); };
PROPS.stick = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); const L = r * 3.6; olStroke(ol, r * 0.36 + ol); octx.beginPath(); octx.moveTo(h.x - dx * r * 0.4, h.y - dy * r * 0.4); octx.lineTo(h.x + dx * L, h.y + dy * L); octx.stroke(); octx.strokeStyle = c.grey > 0.5 ? '#7a7d84' : '#8a5a30'; octx.lineWidth = r * 0.34; octx.stroke(); };
PROPS.lyre = (c, P, r, k, ol) => { const h = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const s = r * 1.3; octx.fillStyle = '#e8b84a'; olStroke(ol, ol); octx.beginPath(); octx.moveTo(h.x - s * 0.7, h.y - s); octx.quadraticCurveTo(h.x - s * 0.9, h.y + s * 0.6, h.x, h.y + s * 0.7); octx.quadraticCurveTo(h.x + s * 0.9, h.y + s * 0.6, h.x + s * 0.7, h.y - s);
  octx.lineTo(h.x + s * 0.5, h.y - s); octx.quadraticCurveTo(h.x + s * 0.5, h.y + s * 0.4, h.x, h.y + s * 0.45); octx.quadraticCurveTo(h.x - s * 0.5, h.y + s * 0.4, h.x - s * 0.5, h.y - s); octx.closePath(); octx.fill(); octx.stroke(); octx.strokeStyle = '#fff6d8'; octx.lineWidth = 1.5; for (const u of [-0.25, 0, 0.25]) { octx.beginPath(); octx.moveTo(h.x + u * s, h.y - s * 0.9); octx.lineTo(h.x + u * s, h.y + s * 0.4); octx.stroke(); } };
PROPS.yarn = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.55; octx.fillStyle = RED; olStroke(ol, ol); octx.beginPath(); octx.arc(h.x, h.y, s, 0, 7); octx.fill(); octx.stroke(); octx.strokeStyle = '#ff8a94'; octx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { octx.beginPath(); octx.arc(h.x, h.y, s * (0.4 + 0.2 * i), i, i + 2.4); octx.stroke(); } };
PROPS.clock = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.7; octx.fillStyle = RED; olStroke(ol, ol); for (const sx of [-1, 1]) { octx.beginPath(); octx.arc(h.x + sx * s * 0.6, h.y - s * 0.85, s * 0.32, 0, 7); octx.fill(); octx.stroke(); }
  octx.beginPath(); octx.arc(h.x, h.y, s, 0, 7); octx.fill(); octx.stroke(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(h.x, h.y, s * 0.72, 0, 7); octx.fill(); octx.strokeStyle = DARK; octx.lineWidth = 2.5; octx.beginPath(); octx.moveTo(h.x, h.y); octx.lineTo(h.x, h.y - s * 0.55); octx.moveTo(h.x, h.y); octx.lineTo(h.x + s * 0.4, h.y); octx.stroke(); };
PROPS.crown = (c, P, r, k, ol) => { const H0 = P.head; octx.fillStyle = c.grey > 0.5 ? '#8a8578' : '#ffcf3a'; olStroke(ol, ol); octx.beginPath(); const y = H0.y - r * 0.75, w = r * 0.85; octx.moveTo(H0.x - w, y); octx.lineTo(H0.x - w, y - r * 0.7); octx.lineTo(H0.x - w * 0.5, y - r * 0.35); octx.lineTo(H0.x, y - r * 0.8); octx.lineTo(H0.x + w * 0.5, y - r * 0.35); octx.lineTo(H0.x + w, y - r * 0.7); octx.lineTo(H0.x + w, y); octx.closePath(); octx.fill(); octx.stroke(); };
PROPS.mic = (c, P, r, k, ol) => { const [h, dx, dy] = handDir(P); olStroke(ol, r * 0.22 + ol); octx.beginPath(); octx.moveTo(h.x, h.y); octx.lineTo(h.x + dx * r * 0.9, h.y + dy * r * 0.9); octx.stroke(); octx.fillStyle = '#9aa0a8'; octx.beginPath(); octx.arc(h.x + dx * r * 1.1, h.y + dy * r * 1.1, r * 0.32, 0, 7); octx.fill(); octx.stroke(); };
PROPS.camera = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.7; octx.fillStyle = '#222'; olStroke(ol, ol); octx.beginPath(); octx.roundRect(h.x - s, h.y - s * 0.65, s * 2, s * 1.3, s * 0.2); octx.fill(); octx.stroke(); octx.fillStyle = '#5ab0ff'; octx.beginPath(); octx.arc(h.x, h.y, s * 0.42, 0, 7); octx.fill(); octx.stroke();
  if (c.flash) { octx.save(); octx.globalCompositeOperation = 'lighter'; const g = octx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * 5); g.addColorStop(0, `rgba(255,255,255,${c.flash})`); g.addColorStop(1, 'rgba(255,255,255,0)'); octx.fillStyle = g; octx.fillRect(h.x - r * 5, h.y - r * 5, r * 10, r * 10); octx.restore(); } };
PROPS.cup = (c, P, r, k, ol) => { const h = P.hR; const s = r * 0.55; octx.fillStyle = '#f4f0e8'; olStroke(ol, ol); octx.beginPath(); octx.moveTo(h.x - s, h.y - s); octx.lineTo(h.x + s, h.y - s); octx.lineTo(h.x + s * 0.75, h.y + s); octx.lineTo(h.x - s * 0.75, h.y + s); octx.closePath(); octx.fill(); octx.stroke(); octx.fillStyle = '#b8402a'; octx.fillRect(h.x - s * 0.9, h.y - s * 0.3, s * 1.8, s * 0.4); };
PROPS.earmuffs = (c, P, r, k, ol) => { const H0 = P.head; octx.strokeStyle = DARK; octx.lineWidth = r * 0.3; octx.beginPath(); octx.arc(H0.x, H0.y, r * 1.02, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); octx.strokeStyle = RED; octx.lineWidth = r * 0.18; octx.stroke();
  const bk = scr(c.neck, -0.06, 0.17, 0); octx.fillStyle = RED; octx.strokeStyle = DARK; octx.lineWidth = ol; octx.beginPath(); octx.ellipse(lerp(H0.x, bk.x, 0.5), lerp(H0.y, bk.y, 0.5) + r * 0.05, r * 0.3, r * 0.4, 0, 0, 7); octx.fill(); octx.stroke(); };
PROPS.sunglasses = (c, P, r, k, ol) => { const H0 = P.head; octx.fillStyle = '#0a0a0c'; octx.beginPath(); octx.roundRect(H0.x - r * 0.55, H0.y - r * 0.28, r * 1.1, r * 0.34, r * 0.12); octx.fill(); };
PROPS.book = (c, P, r, k, ol) => { const h = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const s = r * 0.8; octx.fillStyle = '#7a3a24'; olStroke(ol, ol); octx.beginPath(); octx.rect(h.x - s, h.y - s * 0.7, s * 2, s * 1.4); octx.fill(); octx.stroke(); octx.fillStyle = '#f4ecd8'; octx.fillRect(h.x - s * 0.9, h.y - s * 0.6, s * 0.85, s * 1.2); octx.fillRect(h.x + s * 0.05, h.y - s * 0.6, s * 0.85, s * 1.2); };
PROPS.map = (c, P, r, k, ol) => { const h = { x: (P.hL.x + P.hR.x) / 2, y: (P.hL.y + P.hR.y) / 2 }; const s = r * 1.1; octx.fillStyle = '#e8d8a8'; olStroke(ol, ol); octx.beginPath(); octx.rect(h.x - s, h.y - s * 0.7, s * 2, s * 1.4); octx.fill(); octx.stroke(); octx.strokeStyle = RED; octx.lineWidth = 2.5; octx.setLineDash([5, 4]); octx.beginPath(); octx.moveTo(h.x - s * 0.7, h.y + s * 0.4); octx.quadraticCurveTo(h.x, h.y - s * 0.6, h.x + s * 0.6, h.y); octx.stroke(); octx.setLineDash([]); };
const KEXTRA = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { KEXTRA(c, P, r, k, ol);
  if (c.stone > 0) { octx.save(); octx.globalAlpha = c.stone; octx.strokeStyle = 'rgba(40,36,30,.75)'; octx.lineWidth = Math.max(1.5, 0.012 * k); for (let i = 0; i < 5; i++) { const a = rnd(i + c.seed) * 6.28, x0 = lerp(P.neck.x, P.pel.x, 0.2 + 0.15 * i), y0 = lerp(P.neck.y, P.pel.y, 0.2 + 0.15 * i);
    octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x0 + Math.cos(a) * r * 0.6, y0 + Math.sin(a) * r * 0.6); octx.lineTo(x0 + Math.cos(a + 0.8) * r * 1.0, y0 + Math.sin(a + 0.8) * r * 1.0); octx.stroke(); }
    octx.beginPath(); octx.moveTo(P.head.x - r * 0.4, P.head.y - r * 0.7); octx.lineTo(P.head.x - r * 0.1, P.head.y - r * 0.1); octx.lineTo(P.head.x + r * 0.3, P.head.y + r * 0.2); octx.stroke(); octx.restore(); }
  if (c.prop && PROPS[c.prop]) { octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; if (c.grey > 0.5 && c.prop !== 'bag') octx.globalAlpha *= 0.85; PROPS[c.prop](c, P, r, k, ol); octx.restore(); }
  if (c.prop2 && PROPS[c.prop2]) { octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round'; PROPS[c.prop2](c, P, r, k, ol); octx.restore(); } };

// ---------- crowd ----------
const WALK = ph => { const p = gaitPose(ph, false); return p; };
const LOOKB = t => ({ lean: 0.0, head: 0.1, L: [0.2, -0.1, 0.12], R: [-0.1, 0, 0.12], aL: [0.3, 0.3, 0.4, 0], aR: [0.3, 0.3, 0.4, 0] });
const SELFIE = t => ({ lean: -0.05, head: -0.2, L: [0.05, -0.05, 0.12], R: [-0.05, 0, 0.12], aL: [0.4, 0.4, 0.5, 0], aR: [1.9, 0.5, 0.25, 0] });
const ARMSUP = t => ({ lean: -0.15, head: -0.45, L: [0.15, -0.1, 0.12], R: [-0.1, 0, 0.12], aL: [0.2, 2.7 + 0.15 * Math.sin(t * 9), 0.2, 0], aR: [0.2, 2.7 + 0.15 * Math.sin(t * 9 + 1), 0.2, 0] });
const POINTP = t => ({ lean: -0.05, head: -0.1, L: [0.1, -0.05, 0.14], R: [-0.08, 0, 0.14], aL: [0.2, 0.25, 0.4, 0], aR: [1.55, 0.15, 0.05, 0] });
const BEATCHEST = t => ({ lean: -0.12, head: -0.3, L: [0.2, -0.1, 0.22], R: [-0.15, 0, 0.22], aL: [0.9 + 0.3 * Math.sin(t * 16), 0.4, 2.2, 0], aR: [0.9 - 0.3 * Math.sin(t * 16), 0.4, 2.2, 0] });
const PANICP = t => ({ lean: 0.05 + 0.05 * Math.sin(t * 20), head: -0.3 + 0.2 * Math.sin(t * 13), L: [0.4 * Math.sin(t * 14), -0.3, 0.15], R: [-0.4 * Math.sin(t * 14), -0.3, 0.15], aL: [2.4 + 0.5 * Math.sin(t * 17), 0.8, 0.4, 0], aR: [2.4 + 0.5 * Math.sin(t * 15 + 1), 0.8, 0.4, 0] });
const KNEEL = { lean: 0.35, head: 0.3, py: -0.2, L: [1.5, -2.6, 0.12], R: [-0.1, -1.6, 0.12], aL: [0.5, 0.3, 0.3, 0], aR: [0.5, 0.3, 0.3, 0] };
const SITG = t => ({ lean: -0.15, head: 0.15, py: -0.3, L: [1.4, -0.3, 0.2], R: [1.5, -0.5, 0.2], aL: [0.6, 0.6, 0.3, 0], aR: [0.6, 0.6, 0.3, 0] });
const SLEEPP = t => ({ lean: -1.45, head: 0.05, L: [0.1, -0.2, 0.1], R: [0.3, -0.4, 0.1], aL: [2.9, 0.3, 0.5, 0], aR: [2.6, 0.3, 0.6, 0] });
const FLEXD = t => ({ ...FLEX, lean: -0.02 + 0.02 * Math.sin(t * 5) });
const TIRED = t => ({ lean: 0.75, head: -0.35, py: -0.06, L: [0.45, -0.5, 0.18], R: [0.45, -0.5, 0.18], aL: [0.6, 0.15, 0.2, 0], aR: [0.6, 0.15, 0.2, 0], ...{ lean: 0.75 + 0.05 * Math.sin(t * 14) } });
const DANCE = t => ({ lean: 0.1 * Math.sin(t * 8), head: 0.2 * Math.sin(t * 8), L: [0.4 * Math.max(0, Math.sin(t * 8)), -0.6 * Math.max(0, Math.sin(t * 8)), 0.2], R: [0.4 * Math.max(0, -Math.sin(t * 8)), -0.6 * Math.max(0, -Math.sin(t * 8)), 0.2], aL: [0.4, 2.4 + 0.4 * Math.sin(t * 8), 0.3, 0], aR: [0.4, 2.4 - 0.4 * Math.sin(t * 8), 0.3, 0] });
const SWING = t => ({ lean: 0.2, head: -0.1, L: [0.45, -0.2, 0.22], R: [-0.3, 0, 0.22], aL: [0.5, 0.4, 0.5, 0], aR: [0.4 + 2.2 * Math.max(0, Math.sin(t * 10)), 1.0, 0.4, 0.3] });
const CARRYB = ph => { const p = runPose(ph, 0.6); p.lean = 0.45; p.aR = [0.15, 0.25, 0.1, 0]; return p; };

let CREWS = [];
function initCrowd() {
  const cr = makeCrew(CAST.map(o => ({ acc: o.acc || null, tag: o.name, bulk: o.bulk || 0.06 })));
  CAST.forEach((o, i) => { o.c = cr[i]; o.c.seed = i * 7; if (i < 14) o.te = ELIM[i]; if (o.fat) o.c.fat = o.fat; });
  CREWS = cr;
}
function slot(i, t) { const o = CAST[i], h = HOMES[i]; let dx = h[0] + 0.3 * Math.sin(t * 0.8 + i * 1.7), z = h[1] + 0.18 * Math.sin(t * 0.6 + i * 2.3);
  if (o.te !== undefined && o.stage !== false) { const w = ease(prog(t, o.te - 1.6, o.te - (o.lead ?? 0.6) - 0.05)); dx = lerp(dx, o.sx ?? 0.4, w); z = lerp(z, o.sz ?? 0.1, w); }
  return { x: CX(t) + dx, z }; }
const runPh = (i, t) => (CX(t) + HOMES[i][0]) * Math.PI / 1.15 + i * 1.3;
function runDefault(i, t, k = 1) { const c = CAST[i].c, s = slot(i, t); runAt(c, s.x, s.z, runPose(runPh(i, t), k), [1, 0, 0]); return s; }
// act context: d = t - te; s0 = slot when the act starts (te - lead)
function brakeX(o, d, dec = 0.55) { const lead = o.lead ?? 0.6, bk = Math.min(lead, o.bk ?? lead); const run = clamp(d + lead, 0, lead - bk); const m = clamp(d + bk, 0, dec); return o.s0.x + VC * run + VC * (m - m * m / (2 * dec)); }
const alive = t => 15 - ELIM.filter(e => e <= t).length;
function crowdFrame(t) {
  CAST.forEach((o, i) => { const c = o.c; c.tag = null; c.tagA = 1; c.tagCol = '#fff'; c.prop = o.prop || null; c.prop2 = null; c.phoneOn = false; c.stone = 0; c.bodyCol = null; c.shadeCol = null; c.olCol = null; c.flash = 0; c.glowCol = 'rgba(255,255,255,0.22)'; c.glowK = 0.3; c.acc = o.acc || null; c.eyes = null; c.sz = 1;
    if (i === 14) return;
    const lead = o.lead ?? 0.6, d = t - o.te;
    if (d < -lead) runDefault(i, t); else { if (!o.s0) o.s0 = slot(i, o.te - lead); o.act(c, d, o, t, i); }
    if (t > o.te - 0.9 && t < o.te + 2.4 && c.root.visible && !CLEAN) { c.tag = o.name; c.tagA = win(t, o.te - 0.9, o.te + 2.4, 0.2); c.tagCol = t > o.te + 0.2 ? '#a8adb4' : '#fff'; }
  });
  if (t < 4.85 && !CLEAN) CAST.forEach((o, i) => { const c = o.c; if (!c.root.visible) return; c.tag = o.name; c.tagA = win(t, 0.5 + i * 0.07, 4.85, 0.2) * 0.95; c.tagLift = 0; });
}
// generic acts ------------------------------------------------------------
// stop and do something (pose fn), optional grey after `gAt`, optional bubble
const actStop = (pose, o2 = {}) => (c, d, o, t, i) => { const x = brakeX(o, d, o2.dec || 0.55); const da = d + (o.lead ?? 0.6); const p = mixPose(runPose(runPh(i, t), 0.5), typeof pose === 'function' ? pose(t, d) : pose, ease(prog(da, 0.1, 0.5)));
  runAt(c, x, o.s0.z, p, o2.fwd || [1, 0, 0]); if (o2.prop) c.prop = o2.prop; if (o2.phone) c.phoneOn = true; c.grey = prog(d, o2.gA ?? 0.6, o2.gB ?? 1.1);
  if (o2.say) say(c, o2.say, win(d, o2.sayA ?? -0.5, o2.sayB ?? 1.3, 0.15)); if (o2.hideAt !== undefined && d > o2.hideAt) c.root.visible = false; if (o2.fx) o2.fx(c, d, x, o.s0.z, t); };
// yanked away backwards (grabbed by the beast): fly toward -x and up, spin, fade
const actFling = (o2 = {}) => (c, d, o, t, i) => { if (d < 0) { runDefault(i, t); if (o2.pre) o2.pre(c, d, t); return; }
  const s = slot(i, o.te); const dd = Math.min(d, 1.6); const vx = o2.vx ?? -7, vy = o2.vy ?? 6.5, sp = dd * (o2.spin ?? 9);
  applyPose(c, mixPose(FLAIL_P, PANICP(t), 0.3)); orient(c, [Math.cos(sp), Math.sin(sp), 0], [-Math.sin(sp), Math.cos(sp), 0]);
  c.root.position.set(s.x + VC * 0.15 + vx * dd, 0.3 + vy * dd - 4.9 * dd * dd * (o2.g ?? 1), s.z + (o2.vz ?? 0) * dd); c.root.visible = true; c.grey = clamp(d / 0.5); c.alpha = 1 - prog(d, 1.1, 1.6); if (d > 1.6) c.root.visible = false; };
const FLAIL_P = { lean: -0.3, head: 0.3, L: [0.6, -0.4, 0.1], R: [0.2, -0.2, 0.1], aL: [1.8, 0.8, 0.3, 0], aR: [2.4, 0.5, 0.2, 0] };
// trip & fall forward, slide, lie there
const actTrip = (o2 = {}) => (c, d, o, t, i) => { if (d < 0) { runDefault(i, t); return; } const s = slot(i, o.te); const u = prog(d, 0, 0.35);
  const x = s.x + VC * Math.min(d, 0.5) * (1 - Math.min(d, 0.5)); const pz = s.z; show(c); applyPose(c, mixPose(runPose(runPh(i, o.te), 1), { lean: 0, head: -0.3, L: [0.3, -0.4, 0.15], R: [0.6, -1.1, 0.15], aL: [2.4, 0.4, 0.4, 0], aR: [2.2, 0.5, 0.3, 0] }, u));
  const b = -Math.PI / 2 * ease(u); orient(c, [Math.cos(b), Math.sin(b), 0], [-Math.sin(b), Math.cos(b), 0]); c.root.position.set(x - 0.47 * Math.sin(b) * 0, Math.max(0.08, 0.02 + 0.47 * (1 - u) * 0) , pz); pelvisAt(c, [x, lerp(0.47, 0.12, ease(u)), pz]);
  c.grey = prog(d, 0.4, 0.9); if (o2.say) say(c, o2.say, win(d, 0.3, 1.6, 0.15)); };
// turned to stone where he stands
const actStone = (pose, o2 = {}) => (c, d, o, t, i) => { const x = d < 0 ? brakeX(o, d, o2.dec || 0.4) : brakeX(o, 0, o2.dec || 0.4); const da = d + (o.lead ?? 0.6); const p = typeof pose === 'function' ? pose(d < 0 ? t : o.te, d) : pose;
  runAt(c, x, o.s0.z, mixPose(runPose(runPh(i, Math.min(t, o.te)), 0.5), p, ease(prog(da, 0.05, 0.45))), o2.fwd || [1, 0, 0]); if (o2.prop) c.prop = o2.prop; if (o2.phone) c.phoneOn = d < 0.2;
  const st = prog(d, 0, 0.5); c.stone = st; c.grey = 0; if (st > 0) { c.bodyCol = mixHex('#f6f7fa', '#9c978a', st); c.shadeCol = mixHex('#d8dce3', '#7c776c', st); }
  if (o2.say) say(c, o2.say, win(d, o2.sayA ?? -0.5, 0.1, 0.12)); };
// sink into the ground / water (clipY)
const actSink = (o2 = {}) => (c, d, o, t, i) => { const x = brakeX(o, d, 0.5); const da = d + (o.lead ?? 0.6); const dep = (o2.depth ?? 1.6) * ease(prog(d, 0, o2.dur ?? 1.0));
  runAt(c, x, o.s0.z + (o2.dz ?? 0) * ease(prog(da, 0, 1.2)), mixPose(runPose(runPh(i, t), 0.5), PANICP(t), ease(prog(d, -0.2, 0.2))), [1, 0, 0], -dep); c.clipY = o2.clip ?? 0.0; c.grey = prog(d, 0.3, 0.8); if (dep > 1.5) c.root.visible = false; };
// burned (charcoal)
const actBurn = (o2 = {}) => (c, d, o, t, i) => { const x = brakeX(o, d, 0.5); const b = prog(d, 0, 0.35); runAt(c, x, o.s0.z, mixPose(runPose(runPh(i, t), 0.5), PANICP(t), b), [1, 0, 0]);
  c.bodyCol = mixHex('#f6f7fa', '#2a2624', b); c.shadeCol = mixHex('#d8dce3', '#1a1614', b); c.olCol = '#050505'; if (d > 0 && d < 1.5) fx.push(['flame', x, 0.1, o.s0.z, 1.6, 1 - prog(d, 0.8, 1.5)]); c.alpha = 1 - prog(d, 1.3, 1.8); if (d > 1.8) c.root.visible = false; };

// ---------- monsters: a giant humanoid on the stickman skeleton (3D meshes on the bones) ----------
function makeGiant(o) { const ch = makeChar(false); const m = o.mat, s = o.s || 3; ch.root.scale.setScalar(s);
  const capM = (par, r, len, mat, y0) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat); g.position.y = y0 === undefined ? -len / 2 : y0; g.castShadow = true; g.receiveShadow = true; par.add(g); return g; };
  ch.torsoM = capM(ch.spine, o.torsoR || 0.13, 0.3, m, 0.25); ch.torsoM.scale.set(o.chestX || 1.0, 1, o.chestZ || 1.35);
  if (o.belly !== false) { const b = blob(ch.spine, (o.torsoR || 0.13) * 1.05, 0.12, (o.torsoR || 0.13) * 1.2, 0.01, 0.05, 0, o.matB || m); }
  for (const sd of ['L', 'R']) { const L = ch.legs[sd], A = ch.arms[sd]; capM(L.hip, o.legR || 0.075, 0.2, o.matL || m); capM(L.knee, (o.legR || 0.075) * 0.85, 0.2, o.matL || m);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.09), o.matF || o.matL || m); ft.position.set(0.04, 0.02, 0); ft.castShadow = true; L.foot.add(ft);
    capM(A.sho, o.armR || 0.06, 0.17, o.matA || m); capM(A.el, (o.armR || 0.06) * 0.85, 0.17, o.matA || m); blob(A.hand, 0.055, 0.055, 0.055, 0, -0.02, 0, o.matH || o.matA || m); }
  ch.headG = new THREE.Group(); ch.headG.position.y = 0.17; ch.neck.add(ch.headG); if (o.head) o.head(ch.headG, ch); return ch; }
// chain of spheres following a path fn(u) -> [x,y,z], radius fn(u)
function makeChain(n, mat, par = scene) { const g = new THREE.Group(); par.add(g); const L = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat); m.castShadow = true; g.add(m); L.push(m); } return { g, L }; }
function setChain(ch, path, rad) { const n = ch.L.length; ch.L.forEach((m, i) => { const u = i / (n - 1); const p = path(u); m.position.set(p[0], p[1], p[2]); m.scale.setScalar(rad(u)); }); }

// ---------- camera presets ----------
const chaseCam = (t, o = {}) => { const x = CX(t); return { cp: [x + (o.back ?? 7.2), o.h ?? 3.0, (o.side ?? 0.4) + 0.5 * Math.sin(t * 0.25)], look: [x - (o.look ?? 4.5), o.ly ?? 1.5, 0.25 * Math.sin(t * 0.3)], fov: o.fov ?? 58 }; };
const mixCam = (a, b, u) => ({ cp: lerp3(a.cp, b.cp, u), look: lerp3(a.look, b.look, u), fov: lerp(a.fov, b.fov, u) });

// ---------- frame ----------
let BLOOM = 0.4, SHAKE = t => 0;
function crowdUI(t) {
  if (CLEAN) return; topShade(); const hy = TT ? 230 : 160, cy = hy + 120;
  survivorsPill(t, hy, alive(t), ELIM, WIN_LABEL, D2 + 0.15, D2);
  cap(`15 RAN FROM ${MONSTER}.`, win(t, 0.35, 2.55), cy + 10, '#fff', 54); cap('ONLY ONE SURVIVES.', win(t, 2.65, 4.8), cy + 10, '#fff', 54); cap('GUESS WHO?', win(t, 3.1, 4.8), cy + 80, RED, 64);
  CAST.forEach((o, i) => { if (i === 14) return; const a = win(t, o.te - 0.05, Math.min(o.te + 1.75, (ELIM[i + 1] || 99) - 0.05), 0.12); if (a <= 0) return; const sc = 1 + 0.25 * pulse(t, o.te, 0.12);
    octx.save(); octx.translate(W / 2, cy + 10); octx.scale(sc, sc); text(o.name, 0, 0, 60, 900, '#e8eaee', 4, a, 'center', 'rgba(0,0,0,.95)'); octx.restore(); text(o.reason, W / 2, cy + 78, 38, 900, RED, 2, a, 'center', REDA(.8)); });
  cap('TWO LEFT.', win(t, 28.45, 29.95), cy + 10, '#fff', 56);
  for (const [a, b, s, col, sz, dy] of (window.CAPS || [])) cap(s, win(t, a, b), cy + (dy || 10), col || '#fff', sz || 54);
}
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); crowdFrame(t);
  const cam = WORLD(t);
  const shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + ELIM.reduce((s, e) => s + 0.035 * pulse(t, e, 0.2), 0) + 0.02 + SHAKE(t);
  render3D(cam, shk, BLOOM);
  drawFx(t); drawChars(t); drawFx2(t);
  if (window.POST) POST(t);
  vignette(0.5); lowPoint(t, 30.6, 32.78); crowdUI(t);
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + (window.FLASH ? FLASH(t) : 0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
// thin glowing ray (gaze, laser, reflection)
FXK.ray = (f, t) => { const [, x0, y0, z0, x1, y1, z1, a, col = '140,255,140', w = 0.05] = f; const q0 = scrW(x0, y0, z0), q1 = scrW(x1, y1, z1); if (q0.z > 1 || q1.z > 1 || a <= 0) return; const k = (kAt(q0) + kAt(q1)) / 2;
  octx.save(); octx.globalCompositeOperation = 'lighter'; octx.lineCap = 'round'; for (const [ww, aa] of [[6, 0.15], [2.5, 0.35], [1, 0.9]]) { octx.strokeStyle = `rgba(${col},${aa * a})`; octx.lineWidth = Math.max(2, w * k * ww); octx.beginPath(); octx.moveTo(q0.x, q0.y); octx.lineTo(q1.x, q1.y); octx.stroke(); }
  for (const q of [q0, q1]) { const r = Math.max(8, 0.25 * kAt(q)); const g = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, `rgba(255,255,255,${0.9 * a})`); g.addColorStop(0.3, `rgba(${col},${0.6 * a})`); g.addColorStop(1, `rgba(${col},0)`); octx.fillStyle = g; octx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); } octx.restore(); };
// ================= DRESS: clothes, hair, faces for the 2D stickmen (house style from tempt24 on) =================
// dressUp(c, { top, sl, sl2, pants, shorts, shoe, hood, str, tank, bib, jacket, tee, hair: 'curly'|'spikes'|'bun'|'buzz'|'long', hairCol, band, hat, shades })
// per-frame: c.mood = calm|tempt|det|strain|yell|happy|smirk|shock|worry|sleepy|dizzy, c.gx/c.gy gaze, c.faceYaw, c.sweat (0..1), c.chain (0..1)
const _dfw = new THREE.Vector3(), _dhw = new THREE.Vector3(), _dcd = new THREE.Vector3();
function dressUp(c, o) { c.armDepth = true; c.torsoCol = o.top; if (!o.tank) { c.sleeveCol = o.sl || o.top; c.sleeveCol2 = o.sl2 || o.sl || o.top; } if (o.pants) { c.pantsCol = o.pants; c.pantsW = 1.22; } if (o.shorts) c.shortsCol = o.shorts; c.shoeCol = o.shoe; c.o = o; c.dress = (P, k, ol) => drawDress(c, P, k, ol); }
function faceInfo(c, P, k) { _dfw.set(1, 0, 0).applyQuaternion(c.root.quaternion); if (c.faceYaw) _dfw.applyAxisAngle(UPV, c.faceYaw); _dfw.y = 0; if (_dfw.lengthSq() < 1e-4) _dfw.set(0, 0, 1); _dfw.normalize();
  _dhw.set(0, 0.17, 0); c.neck.localToWorld(_dhw); _dcd.copy(_dhw).sub(camera.position).normalize(); const q = scrW(_dhw.x + _dfw.x * 0.3, _dhw.y, _dhw.z + _dfw.z * 0.3); const pu = 0.3 * k / (c.sz || 1);
  c._side = clamp((q.x - P.head.x) / pu, -1, 1); c._away = _dfw.dot(_dcd); }
function drawDress(c, P, k, ol) { faceInfo(c, P, k); const o = c.o, N = P.neck, Pv = P.pel; const dx = Pv.x - N.x, dy = Pv.y - N.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux; const at = (tt, of) => [N.x + ux * len * tt + nx * of, N.y + uy * len * tt + ny * of];
  const sd = c._side, front = c._away < 0.3; octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round';
  if (o.hood) { const r = 0.165 * k; const hx = N.x - sd * r * 0.55, hy = N.y - r * 0.15; octx.fillStyle = mixHex(o.top, '#000000', 0.18); octx.strokeStyle = DARK; octx.lineWidth = ol * 2; octx.beginPath(); octx.ellipse(hx, hy, r * (0.85 - 0.15 * Math.abs(sd)), r * 0.55, -sd * 0.3, 0, 7); octx.stroke(); octx.fill(); }
  const hw = 0.035 * k * (1 - 0.6 * Math.abs(sd)), sh = sd * 0.03 * k;
  if (o.tank) { octx.strokeStyle = o.trim || '#ffffff'; octx.lineWidth = 0.018 * k; for (const sg of [-1, 1]) { octx.beginPath(); octx.moveTo(...at(0.0, sh + sg * 0.06 * k)); octx.quadraticCurveTo(...at(0.2, sh + sg * 0.07 * k), ...at(0.33, sh + sg * 0.13 * k)); octx.stroke(); } }
  if (front) {
    if (o.hood) { octx.strokeStyle = o.str; octx.lineWidth = 0.014 * k; for (const sg of [-1, 1]) { const a = at(0.04, sh + sg * hw), b = at(0.3, sh + sg * hw * 1.2); octx.beginPath(); octx.moveTo(...a); octx.lineTo(...b); octx.stroke(); octx.fillStyle = o.str; octx.beginPath(); octx.arc(b[0], b[1], 0.012 * k, 0, 7); octx.fill(); }
      octx.strokeStyle = 'rgba(0,0,0,.45)'; octx.lineWidth = 0.012 * k; const pw = 0.09 * k * (1 - 0.4 * Math.abs(sd)); octx.beginPath(); octx.moveTo(...at(0.62, sh - pw)); octx.lineTo(...at(0.6, sh + pw)); octx.lineTo(...at(0.88, sh + pw * 1.1)); octx.lineTo(...at(0.88, sh - pw * 1.1)); octx.closePath(); octx.stroke(); }
    if (o.bib && Math.abs(sd) < 0.78) { const ang = Math.atan2(uy, ux) - Math.PI / 2, [cx, cy] = at(0.48, sh * 1.5); const bw = 0.17 * k * (1 - 0.25 * Math.abs(sd)); octx.save(); octx.translate(cx, cy); octx.rotate(ang); octx.fillStyle = '#f6f6f2'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.6; octx.beginPath(); octx.roundRect(-bw / 2, -0.065 * k, bw, 0.13 * k, 0.012 * k); octx.fill(); if (!c.soft) octx.stroke();
      octx.fillStyle = '#111'; octx.font = `900 ${Math.round(0.1 * k)}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(o.bib, 0, 0.006 * k); octx.restore(); }
    if (o.jacket) { octx.strokeStyle = '#f2f2f2'; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(...at(0.02, sh)); octx.lineTo(...at(0.95, sh)); octx.stroke(); }
    if (o.tee) { octx.strokeStyle = 'rgba(0,0,0,.5)'; octx.lineWidth = 0.014 * k; octx.beginPath(); octx.moveTo(...at(0.0, sh - 0.05 * k)); octx.quadraticCurveTo(...at(0.12, sh), ...at(0.0, sh + 0.05 * k)); octx.stroke(); }
    if (c.chain > 0.01) { octx.globalAlpha = c.chain; octx.strokeStyle = '#ffd24a'; octx.shadowColor = '#ffc040'; octx.shadowBlur = 0.15 * k; octx.lineWidth = 0.02 * k; octx.beginPath(); octx.moveTo(...at(0.02, sh - 0.07 * k)); octx.quadraticCurveTo(...at(0.42, sh), ...at(0.02, sh + 0.07 * k)); octx.stroke(); octx.fillStyle = '#ffe07a'; const [mx, my] = at(0.3, sh); octx.beginPath(); octx.arc(mx, my, 0.03 * k, 0, 7); octx.fill(); octx.shadowBlur = 0; octx.globalAlpha = 1; } }
  octx.restore(); }
function drawHair(c, P, r, ol) { const o = c.o; if (!o || !o.hair) return; const H0 = P.head, sd = c._side || 0, away = c._away > 0.55, t = T_; const HC = o.hairCol || '#1b1520';
  const x = H0.x, y = H0.y - (c.hb || 0) * r; const HL = tone(HC, 0.35), HD = tone(HC, -0.45), HO = c.soft ? 'rgba(0,0,0,0)' : DARK, OW = c.soft ? 0.01 : ol; const sw = c.hsw || 0;
  octx.save(); octx.lineJoin = 'round'; octx.lineCap = 'round';
  const yF = -0.36, yB = away ? 0.55 : -0.36 + 0.55 * Math.abs(sd); const yL = sd > 0 ? yB : yF, yR = sd > 0 ? yF : (sd < 0 ? yB : yF);
  const capPath = (lo = 0) => { octx.beginPath(); octx.moveTo(x - r * 1.3, y + (yL + lo) * r); octx.quadraticCurveTo(x, y + (Math.min(yL, yR) + lo) * r - r * 0.12, x + r * 1.3, y + (yR + lo) * r); octx.lineTo(x + r * 1.3, y - r * 1.5); octx.lineTo(x - r * 1.3, y - r * 1.5); octx.closePath(); };
  const cover = (lo = 0) => { octx.save(); octx.beginPath(); octx.arc(x, H0.y, r + OW * 0.3, 0, 7); octx.clip(); capPath(lo); const g = octx.createLinearGradient(x - r, y - r, x + r, y); g.addColorStop(0, HL); g.addColorStop(0.5, HC); g.addColorStop(1, HD); octx.fillStyle = g; octx.fill();
    octx.strokeStyle = HL; octx.globalAlpha = 0.45; octx.lineWidth = Math.max(1, r * 0.035); for (let j = 0; j < 9; j++) { const xx = x - r * 0.9 + j * r * 0.22; octx.beginPath(); octx.moveTo(xx, y - r * 1.0); octx.quadraticCurveTo(xx + r * 0.12 - sd * r * 0.1, y - r * 0.6, xx + r * 0.05 - sd * r * 0.2, y + Math.min(yL, yR) * r); octx.stroke(); } octx.restore(); };
  if (o.hair === 'curly') { const B = []; for (let j = 0; j < 13; j++) { const a = Math.PI + 0.08 + (Math.PI - 0.16) * j / 12; B.push([x + Math.cos(a) * r * 0.9 - sd * r * 0.1, y + Math.sin(a) * r * 0.88 - r * 0.05, r * (0.2 + 0.05 * rnd(j + 3))]); }
    for (let j = 0; j < 7; j++) B.push([x + (j - 3) * r * 0.2 - sd * r * 0.12, y - r * (1.0 + 0.1 * rnd(j + 9)), r * (0.2 + 0.04 * rnd(j + 1))]);
    if (away || Math.abs(sd) > 0.3) for (let j = 0; j < 6; j++) { const bs = -(Math.sign(sd) || 1); B.push([x + bs * r * (0.75 + 0.1 * rnd(j)), y - r * 0.5 + j * r * 0.2, r * 0.2]); }
    octx.fillStyle = HO; for (const [bx2, by, br] of B) { octx.beginPath(); octx.arc(bx2, by, br + OW, 0, 7); octx.fill(); }
    for (const [bx2, by, br] of B) { const g = octx.createRadialGradient(bx2 - br * 0.35, by - br * 0.4, br * 0.1, bx2, by, br); g.addColorStop(0, HL); g.addColorStop(0.55, HC); g.addColorStop(1, HD); octx.fillStyle = g; octx.beginPath(); octx.arc(bx2, by, br, 0, 7); octx.fill(); }
    cover(); octx.lineWidth = Math.max(1, r * 0.04); B.forEach(([bx2, by, br], j) => { octx.strokeStyle = j % 2 ? HL : HD; octx.beginPath(); octx.arc(bx2 + br * 0.05, by + br * 0.05, br * 0.5, 0.5 + j, 0.5 + j + 3.6); octx.stroke(); octx.strokeStyle = HL; octx.beginPath(); octx.arc(bx2 - br * 0.1, by - br * 0.1, br * 0.22, 3.3 + j, 3.3 + j + 2.8); octx.stroke(); });
    octx.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < 4; j++) { const [bx2, by, br] = B[13 + j] || B[j]; octx.beginPath(); octx.ellipse(bx2 - br * 0.35, by - br * 0.45, br * 0.22, br * 0.12, -0.6, 0, 7); octx.fill(); } }
  if (o.hair === 'swept') { const top = y - r * 1.2, wob = sw * r * 0.6, dir = sd < -0.15 ? -1 : 1, hl = Math.min(yL, yR);
    const mass = () => { octx.beginPath(); octx.moveTo(x - r * 1.03, y + (yL + 0.08) * r); octx.bezierCurveTo(x - r * 1.22, y - r * 0.95, x - r * 0.65, top - r * 0.14, x + wob * 0.3, top); octx.bezierCurveTo(x + r * 0.68, top - r * 0.12, x + r * 1.22, y - r * 0.95, x + r * 1.03, y + (yR + 0.08) * r);
      octx.quadraticCurveTo(x + r * 0.5, y + (yR - 0.02) * r, x, y + (hl - 0.06) * r); octx.quadraticCurveTo(x - r * 0.5, y + (yL - 0.02) * r, x - r * 1.03, y + (yL + 0.08) * r); octx.closePath(); };
    mass(); const g = octx.createLinearGradient(x - r * 0.8, top, x + r * 0.9, y); g.addColorStop(0, HL); g.addColorStop(0.45, HC); g.addColorStop(1, HD); octx.fillStyle = g; octx.fill();
    if (!away) { for (let j = 0; j < 8; j++) { const u = j / 7, a = Math.PI * (1.12 + 0.76 * u); const rx = x + Math.cos(a) * r * 0.95, ry = y + Math.sin(a) * r * 1.05; const tx = rx + dir * r * (0.28 + 0.1 * rnd(j)) + wob, ty = y + (hl + 0.12 + 0.12 * Math.sin(u * 3.1)) * r - (c.hb || 0) * r * 0.5;
        const w = r * 0.2; const gg = octx.createLinearGradient(rx, ry, tx, ty); gg.addColorStop(0, j % 2 ? HC : HL); gg.addColorStop(1, HD); octx.fillStyle = gg; octx.beginPath(); octx.moveTo(rx - w, ry); octx.quadraticCurveTo(rx - w * 0.6 + dir * r * 0.05, (ry + ty) / 2, tx, ty); octx.quadraticCurveTo(rx + w + dir * r * 0.2, (ry + ty) / 2 - r * 0.05, rx + w, ry); octx.closePath(); octx.fill(); }
      if (Math.abs(sd) < 0.5) for (const e of [-1, 1]) { const sx = x + e * r * 0.93; octx.fillStyle = HD; octx.beginPath(); octx.moveTo(sx - e * r * 0.02, y - r * 0.45); octx.quadraticCurveTo(sx + e * r * 0.08, y - r * 0.05, sx - e * r * 0.02, y + r * 0.12); octx.quadraticCurveTo(sx - e * r * 0.12, y - r * 0.1, sx - e * r * 0.14, y - r * 0.45); octx.fill(); } }
    octx.save(); mass(); octx.clip(); octx.lineWidth = Math.max(1, r * 0.018);
    for (let j = 0; j < 14; j++) { const u = j / 13, sx0 = x - r * 1.0 + u * r * 2.0; octx.strokeStyle = j % 3 ? HD : HL; octx.globalAlpha = j % 3 ? 0.28 : 0.35; octx.beginPath(); octx.moveTo(sx0 - dir * r * 0.3, top - r * 0.1); octx.quadraticCurveTo(sx0 + dir * r * 0.05 + wob * 0.5, y - r * 0.75, sx0 + dir * r * 0.3 + wob, y + hl * r + r * 0.1); octx.stroke(); }
    octx.globalAlpha = 0.16; octx.strokeStyle = '#ffffff'; octx.lineWidth = r * 0.12; octx.beginPath(); octx.arc(x - dir * r * 0.1, y - r * 0.25, r * 0.82, Math.PI * (dir > 0 ? 1.25 : 1.5), Math.PI * (dir > 0 ? 1.5 : 1.75)); octx.stroke(); octx.restore(); }
  if (o.hair === 'spikes') { for (const row of [0, 1]) { const n = 7 + row; for (let j = 0; j < n; j++) { const a = Math.PI + 0.22 + (Math.PI - 0.44) * (j + 0.5 * row) / (n - 1 + 0.5 * row); const L = r * (row ? 1.38 : 1.55) + r * 0.08 * Math.sin(j * 2.1); const wob = (sw + 0.06 * Math.sin(t * 9 + j)) * r;
        const bx1 = x + Math.cos(a - 0.2) * r * 0.9, by1 = y + Math.sin(a - 0.2) * r * 0.9, bx3 = x + Math.cos(a + 0.2) * r * 0.9, by3 = y + Math.sin(a + 0.2) * r * 0.9, tx = x + Math.cos(a) * L - sd * r * 0.3 + wob, ty = y + Math.sin(a) * L - r * 0.05;
        octx.beginPath(); octx.moveTo(bx1, by1); octx.quadraticCurveTo((bx1 + tx) / 2 - r * 0.05, (by1 + ty) / 2, tx, ty); octx.quadraticCurveTo((bx3 + tx) / 2 + r * 0.05, (by3 + ty) / 2, bx3, by3); octx.closePath();
        const g = octx.createLinearGradient(bx1, by1, tx, ty); g.addColorStop(0, row ? HD : HC); g.addColorStop(1, row ? HC : HL); octx.fillStyle = g; octx.strokeStyle = HO; octx.lineWidth = OW; octx.stroke(); octx.fill();
        octx.strokeStyle = HL; octx.lineWidth = Math.max(1, r * 0.035); octx.beginPath(); octx.moveTo(lerp(bx1, bx3, 0.4), lerp(by1, by3, 0.4)); octx.lineTo(lerp(lerp(bx1, bx3, 0.4), tx, 0.8), lerp(lerp(by1, by3, 0.4), ty, 0.8)); octx.stroke(); } } cover(); }
  if (o.hair === 'long') { const bs = -(Math.sign(sd) || 1); const px = x + bs * r * (0.7 + 0.2 * Math.abs(sd)), py = y - r * 0.55; const sx = sw * r * 2.2;
    octx.save(); octx.beginPath(); octx.rect(x - r * 5, y - r * 5, r * 10, r * 10); octx.arc(x, H0.y, r + OW * 0.6, 0, 7, true); octx.clip('evenodd');
    const tipX = px + bs * r * 0.9 + sx, tipY = py + r * 1.6 - Math.abs(sx) * 0.3; octx.beginPath(); octx.moveTo(px - r * 0.18, py); octx.bezierCurveTo(px + bs * r * 0.6, py + r * 0.2, tipX - bs * r * 0.4, tipY - r * 0.6, tipX, tipY); octx.bezierCurveTo(tipX - bs * r * 0.6, tipY - r * 0.4, px + bs * r * 0.1, py + r * 0.6, px + r * 0.18, py + r * 0.15); octx.closePath();
    const g = octx.createLinearGradient(px, py, tipX, tipY); g.addColorStop(0, HC); g.addColorStop(1, HD); octx.fillStyle = g; octx.strokeStyle = HO; octx.lineWidth = OW * 2; octx.stroke(); octx.fill();
    octx.strokeStyle = HL; octx.lineWidth = Math.max(1, r * 0.03); for (let j = 0; j < 5; j++) { const f = (j - 2) * 0.08 * r; octx.beginPath(); octx.moveTo(px + f, py + r * 0.05); octx.bezierCurveTo(px + bs * r * 0.5 + f, py + r * 0.3, tipX - bs * r * 0.35 + f, tipY - r * 0.55, tipX + f * 0.3, tipY - r * 0.05); octx.stroke(); } octx.restore();
    cover(); octx.fillStyle = o.tie || '#ff4f8a'; octx.beginPath(); octx.arc(px, py + r * 0.05, r * 0.11, 0, 7); octx.fill(); }
  if (o.hair === 'bun') { const bx2 = x - sd * r * 0.55, by = y - r * 0.95; octx.fillStyle = HO; octx.beginPath(); octx.arc(bx2, by, r * 0.42 + OW, 0, 7); octx.fill(); const g = octx.createRadialGradient(bx2 - r * 0.15, by - r * 0.15, r * 0.05, bx2, by, r * 0.42); g.addColorStop(0, HL); g.addColorStop(1, HD); octx.fillStyle = g; octx.beginPath(); octx.arc(bx2, by, r * 0.42, 0, 7); octx.fill(); cover(0.05);
    octx.strokeStyle = HL; octx.lineWidth = r * 0.04; for (let j = 0; j < 3; j++) { octx.beginPath(); octx.arc(bx2, by, r * (0.15 + 0.08 * j), 3.3 + j, 5.4 + j); octx.stroke(); } }
  if (o.hair === 'buzz') { cover(0.08); }
  if (o.band) { const bc = o.band; octx.save(); octx.beginPath(); octx.arc(x, H0.y, r + OW * 0.3, 0, 7); octx.clip(); const bg = octx.createLinearGradient(x, y - r * 0.5, x, y - r * 0.34); bg.addColorStop(0, tone(bc, 0.3)); bg.addColorStop(1, tone(bc, -0.25)); octx.fillStyle = bg; octx.fillRect(x - r * 1.5, y - r * 0.5, r * 3, r * 0.17);
      octx.strokeStyle = tone(bc, 0.45); octx.lineWidth = Math.max(1, r * 0.025); octx.beginPath(); octx.moveTo(x - r * 1.5, y - r * 0.47); octx.lineTo(x + r * 1.5, y - r * 0.47); octx.stroke(); octx.restore();
    if (Math.abs(sd) > 0.2 || away) { const bs = -(Math.sign(sd) || 1), ph = Math.sin(t * (7 + 6 * (c.speed || 0))); octx.fillStyle = bc; octx.strokeStyle = tone(bc, -0.5); octx.lineWidth = OW; const bx0 = x + bs * r * 0.92, by0 = y - r * 0.4; const L = 0.7 + 0.35 * (c.speed || 0); for (const off of [0, 0.12]) { octx.beginPath(); octx.moveTo(bx0, by0 - r * 0.06 + off * r); octx.quadraticCurveTo(bx0 + bs * r * 0.4 * L, by0 + r * (off - 0.05 * ph), bx0 + bs * r * L, by0 + r * (0.12 + off + 0.14 * ph)); octx.lineTo(bx0 + bs * r * (L - 0.12), by0 + r * (0.24 + off + 0.14 * ph)); octx.quadraticCurveTo(bx0 + bs * r * 0.3, by0 + r * (0.12 + off), bx0, by0 + r * (0.06 + off)); octx.closePath(); octx.fill(); octx.stroke(); } } }
  octx.restore(); }
function drawFace(c, P, r, ol) { if (c._away > 0.5 || c.noFace) return; const H0 = P.head, sd = c._side, m = c.mood || 'calm'; const fx = H0.x + sd * r * 0.4, fy = H0.y + r * 0.08; const sp = r * 0.3 * (1 - 0.3 * Math.abs(sd));
  octx.save(); octx.lineCap = 'round'; octx.lineJoin = 'round'; const gx = c.gx === undefined ? sd : c.gx, gy = c.gy || 0;
  if (c.o && c.o.shades) { octx.fillStyle = '#0b0b0e'; const ey = fy - r * 0.1; octx.beginPath(); octx.roundRect(fx - sp - r * 0.24, ey - r * 0.16, r * 0.46, r * 0.32, r * 0.1); octx.roundRect(fx + sp - r * 0.22, ey - r * 0.16, r * 0.46, r * 0.32, r * 0.1); octx.fill(); octx.fillRect(fx - sp, ey - r * 0.08, sp * 2, r * 0.07);
    octx.fillStyle = 'rgba(255,255,255,.5)'; octx.fillRect(fx - sp - r * 0.14, ey - r * 0.1, r * 0.08, r * 0.06); octx.fillRect(fx + sp - r * 0.12, ey - r * 0.1, r * 0.08, r * 0.06); }
  else for (const e of [-1, 1]) { const far = e * (sd || 1) < 0 && Math.abs(sd) > 0.15; const wsc = far ? 1 - 0.4 * Math.abs(sd) : 1; const ex = fx + e * sp, ey = fy - r * 0.1;
    const rx = r * 0.15 * wsc, ry = r * 0.19 * (m === 'sleepy' ? 0.4 : m === 'det' || m === 'strain' || m === 'smirk' ? 0.8 : m === 'shock' ? 1.2 : m === 'yell' ? 0.65 : 1);
    octx.fillStyle = '#ffffff'; octx.strokeStyle = c.soft ? 'rgba(60,40,40,.55)' : DARK; octx.lineWidth = c.soft ? Math.max(1, r * 0.03) : ol * 0.55; octx.beginPath(); octx.ellipse(ex, ey, rx, ry, 0, 0, 7); octx.fill(); octx.stroke();
    octx.save(); octx.beginPath(); octx.ellipse(ex, ey, rx, ry, 0, 0, 7); octx.clip(); const pr = m === 'shock' ? 0.07 : 0.1; const ix = ex + gx * rx * 0.42, iy = ey + gy * ry * 0.4; const ig = octx.createRadialGradient(ix, iy, 0, ix, iy, r * pr); ig.addColorStop(0, tone(c.o.eye || '#5a3a22', 0.3)); ig.addColorStop(1, c.o.eye || '#5a3a22'); octx.fillStyle = ig; octx.beginPath(); octx.arc(ix, iy, r * pr, 0, 7); octx.fill();
    octx.fillStyle = DARK; octx.beginPath(); octx.arc(ix, iy, r * pr * 0.5, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(ix - r * 0.03, iy - r * 0.035, r * 0.028, 0, 7); octx.fill(); octx.fillStyle = 'rgba(0,0,0,.12)'; octx.fillRect(ex - rx, ey - ry, rx * 2, ry * 0.35); octx.restore();
    octx.strokeStyle = DARK; octx.lineWidth = r * 0.05; octx.beginPath(); octx.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); octx.stroke();
    const by = ey - ry - r * 0.08; const inner = m === 'det' || m === 'strain' || m === 'yell' ? r * 0.11 : m === 'tempt' || m === 'worry' || m === 'shock' ? -r * 0.08 : m === 'happy' ? -r * 0.04 : m === 'smirk' ? (e > 0 ? -r * 0.06 : r * 0.04) : 0; const outer = m === 'tempt' || m === 'shock' ? -r * 0.04 : 0;
    octx.strokeStyle = DARK; octx.lineWidth = r * 0.075; octx.beginPath(); octx.moveTo(ex + e * rx * 1.15, by + outer); octx.lineTo(ex - e * rx * 0.85, by + inner); octx.stroke(); }
  { const nx2 = fx + sd * r * 0.22, ny2 = fy + r * 0.12; octx.strokeStyle = 'rgba(40,30,40,.45)'; octx.lineWidth = r * 0.045; octx.beginPath(); octx.moveTo(nx2, ny2 - r * 0.1); octx.quadraticCurveTo(nx2 + (sd || 0.3) * r * 0.1, ny2, nx2 - (sd > 0 ? 0 : r * 0.04), ny2 + r * 0.04); octx.stroke();
    if (m !== 'shock') { octx.fillStyle = 'rgba(255,120,120,.18)'; for (const e of [-1, 1]) { octx.beginPath(); octx.ellipse(fx + e * sp * 1.2, fy + r * 0.22, r * 0.12, r * 0.07, 0, 0, 7); octx.fill(); } } }
  const mx = fx + sd * r * 0.05, my = fy + r * 0.42, mw = r * 0.22 * (1 - 0.3 * Math.abs(sd)); octx.strokeStyle = DARK; octx.lineWidth = r * 0.07;
  if (m === 'happy') { octx.fillStyle = DARK; octx.beginPath(); octx.moveTo(mx - mw * 1.3, my - r * 0.06); octx.quadraticCurveTo(mx, my + r * 0.3, mx + mw * 1.3, my - r * 0.06); octx.closePath(); octx.fill(); octx.fillStyle = '#fff'; octx.fillRect(mx - mw * 0.9, my - r * 0.04, mw * 1.8, r * 0.06); }
  else if (m === 'yell') { octx.fillStyle = DARK; octx.beginPath(); octx.ellipse(mx, my + r * 0.04, mw * 0.85, r * 0.17, 0, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.fillRect(mx - mw * 0.6, my - r * 0.1, mw * 1.2, r * 0.05); octx.fillStyle = '#d8404a'; octx.beginPath(); octx.ellipse(mx, my + r * 0.13, mw * 0.45, r * 0.05, 0, 0, 7); octx.fill(); }
  else if (m === 'shock') { octx.fillStyle = DARK; octx.beginPath(); octx.ellipse(mx, my + r * 0.02, mw * 0.5, r * 0.13, 0, 0, 7); octx.fill(); }
  else if (m === 'tempt') { octx.fillStyle = DARK; octx.beginPath(); octx.ellipse(mx, my, mw * 0.45, r * 0.08, 0, 0, 7); octx.fill(); }
  else if (m === 'strain') { octx.fillStyle = '#fff'; octx.beginPath(); octx.roundRect(mx - mw, my - r * 0.06, mw * 2, r * 0.12, r * 0.03); octx.fill(); octx.lineWidth = r * 0.04; octx.stroke(); octx.beginPath(); octx.moveTo(mx - mw, my); octx.lineTo(mx + mw, my); octx.stroke(); }
  else if (m === 'smirk') { octx.beginPath(); octx.moveTo(mx - mw, my + r * 0.02); octx.quadraticCurveTo(mx + mw * 0.2, my + r * 0.06, mx + mw * 1.1, my - r * 0.09); octx.stroke(); }
  else if (m === 'sleepy') { octx.beginPath(); octx.ellipse(mx, my, mw * 0.6, r * 0.12, 0, 0, 7); octx.fillStyle = DARK; octx.fill(); }
  else if (m === 'worry' || m === 'dizzy') { octx.beginPath(); octx.moveTo(mx - mw, my + r * 0.04); octx.quadraticCurveTo(mx, my - r * 0.08, mx + mw, my + r * 0.04); octx.stroke(); }
  else if (m === 'det') { octx.beginPath(); octx.moveTo(mx - mw, my); octx.quadraticCurveTo(mx, my + r * 0.02, mx + mw, my - r * 0.03); octx.stroke(); }
  else { octx.beginPath(); octx.moveTo(mx - mw * 0.8, my); octx.quadraticCurveTo(mx, my + r * 0.06, mx + mw * 0.8, my); octx.stroke(); }
  if (c.sweat > 0.01) { octx.globalAlpha = c.sweat; for (let j = 0; j < 3; j++) { const p = (T_ * 1.3 + j / 3) % 1; const sx = H0.x + (j - 1) * r * 0.8 - sd * r * 0.3, sy = H0.y - r * 0.4 + p * r * 1.1; octx.fillStyle = '#bfe8ff'; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.4; octx.beginPath(); octx.moveTo(sx, sy - r * 0.13); octx.quadraticCurveTo(sx + r * 0.08, sy, sx, sy + r * 0.06); octx.quadraticCurveTo(sx - r * 0.08, sy, sx, sy - r * 0.13); octx.fill(); octx.stroke(); } octx.globalAlpha = 1; }
  octx.restore(); }
function drawHat(c, P, r, ol) { const o = c.o; if (!o || !o.hat) return; const H0 = P.head, sd = c._side || 0; octx.save(); octx.translate(H0.x - sd * r * 0.2, H0.y - r * 0.85); octx.rotate(-0.25 - sd * 0.15);
  octx.fillStyle = o.hat; octx.strokeStyle = DARK; octx.lineWidth = ol * 1.4; octx.beginPath(); octx.moveTo(-r * 0.45, 0); octx.lineTo(0, -r * 1.1); octx.lineTo(r * 0.45, 0); octx.closePath(); octx.stroke(); octx.fill();
  octx.save(); octx.clip(); octx.fillStyle = '#ffffff'; for (let j = 0; j < 3; j++) { octx.beginPath(); octx.arc((j - 1) * r * 0.22, -r * (0.25 + 0.25 * j), r * 0.07, 0, 7); octx.fill(); } octx.restore();
  octx.fillStyle = '#ff4fa0'; octx.beginPath(); octx.arc(0, -r * 1.12, r * 0.13, 0, 7); octx.fill(); octx.restore(); }
const KXD = window.EXTRA;
function drawEar(c, P, r, ol) { if (c._away > 0.6) return; const sd = c._side || 0; if (Math.abs(sd) < 0.25) { for (const e of [-1, 1]) ear1(P.head.x + e * r * 0.97, P.head.y + r * 0.05, r, e, c); return; } ear1(P.head.x - Math.sign(sd) * r * (0.62 + 0.3 * (1 - Math.abs(sd))), P.head.y + r * 0.1, r, -Math.sign(sd), c); }
function ear1(x, y, r, e, c) { const base = c.bodyCol || mixHex('#f6f7fa', '#6e7279', c.grey); octx.fillStyle = tone(base, -0.04); octx.strokeStyle = tone(base, -0.28); octx.lineWidth = Math.max(1, r * 0.03); octx.beginPath(); octx.ellipse(x, y, r * 0.1, r * 0.16, 0, 0, 7); octx.fill(); octx.stroke(); octx.strokeStyle = tone(base, -0.18); octx.beginPath(); octx.arc(x - e * r * 0.01, y, r * 0.055, e > 0 ? -1.3 : 1.84, e > 0 ? 1.3 : 4.44); octx.stroke(); }
function drawKit(c, P, k, ol) { const o = c.o; for (const s of ['L', 'R']) { const f = P['f' + s], kn = P['k' + s], dx = f.x - kn.x, dy = f.y - kn.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    if (o.sock) { octx.strokeStyle = o.sock; octx.lineWidth = 0.075 * k; octx.lineCap = 'butt'; octx.beginPath(); octx.moveTo(f.x - ux * 0.11 * k, f.y - uy * 0.11 * k); octx.lineTo(f.x - ux * 0.05 * k, f.y - uy * 0.05 * k); octx.stroke(); octx.lineCap = 'round'; }
    if (c.shoeCol) { const cx = f.x + ux * 0.01 * k, cy = f.y + uy * 0.01 * k; octx.strokeStyle = o.sole || 'rgba(255,255,255,.95)'; octx.lineWidth = Math.max(1.5, 0.018 * k); octx.beginPath(); octx.ellipse(cx, cy + 0.012 * k, 0.08 * k, 0.04 * k, 0, 0.15 * Math.PI, 0.85 * Math.PI); octx.stroke();
      octx.strokeStyle = o.stripe || tone(c.shoeCol, -0.35); octx.lineWidth = Math.max(1.2, 0.012 * k); octx.beginPath(); octx.moveTo(cx - 0.05 * k, cy + 0.01 * k); octx.quadraticCurveTo(cx, cy - 0.025 * k, cx + 0.055 * k, cy - 0.01 * k); octx.stroke();
      octx.strokeStyle = 'rgba(255,255,255,.7)'; octx.lineWidth = Math.max(1, 0.008 * k); for (let j = 0; j < 3; j++) { octx.beginPath(); octx.moveTo(cx - 0.02 * k + j * 0.012 * k, cy - 0.035 * k); octx.lineTo(cx - 0.005 * k + j * 0.012 * k, cy - 0.02 * k); octx.stroke(); } } }
  if (o.wrist) for (const s of ['L', 'R']) { const h = P['h' + s], e = P['e' + s], dx = h.x - e.x, dy = h.y - e.y, L = Math.hypot(dx, dy) || 1; const bx2 = h.x - dx / L * 0.06 * k, by = h.y - dy / L * 0.06 * k; octx.strokeStyle = o.wrist; octx.lineWidth = 0.06 * k; octx.lineCap = 'butt'; octx.beginPath(); octx.moveTo(bx2 - dx / L * 0.02 * k, by - dy / L * 0.02 * k); octx.lineTo(bx2 + dx / L * 0.02 * k, by + dy / L * 0.02 * k); octx.stroke(); octx.lineCap = 'round'; } }
window.EXTRA = (c, P, r, k, ol) => { if (c.o) { if (!c.armDepth) faceInfo(c, P, k); octx.save(); drawKit(c, P, k, ol); drawEar(c, P, r, ol); drawHair(c, P, r, ol); drawFace(c, P, r, ol); drawHat(c, P, r, ol); octx.restore(); } KXD(c, P, r, k, ol); };
// ================= THE LAST SLICE — two brothers race up their stairs to the last pizza slice, sabotage each other, the dog quietly takes it. 26 s =================
renderer.toneMappingExposure = 1.25; const BLOOMK = 0.55; camera.far = 300; camera.updateProjectionMatrix();
const STW = 0.62, STH = 0.36, NS = 28, LW = 1.45, LG = 0.5, TOPX = NS * STW, TOPY2 = NS * STH, TEND = 26;
const ZB = LW + LG, ZL = 0, ZD = -(LW + LG), ZM = (ZB + ZL) / 2;
const TABX = TOPX + 2.7, TABY = TOPY2 + 0.74;
scene.background = canvasTex(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060608'); gr.addColorStop(1, '#141418'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { const x = i * w / 17, fw = w / 17; const fg = g.createLinearGradient(x - fw / 2, 0, x + fw / 2, 0); fg.addColorStop(0, 'rgba(0,0,0,0.45)'); fg.addColorStop(0.5, 'rgba(70,70,80,0.18)'); fg.addColorStop(1, 'rgba(0,0,0,0.45)'); g.fillStyle = fg; g.fillRect(x - fw / 2, 0, fw, h); }
  const v = g.createRadialGradient(w / 2, h * 0.25, 10, w / 2, h * 0.25, h * 0.6); v.addColorStop(0, 'rgba(255,255,255,0.08)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.FogExp2(0x0a0a0d, 0.022);
// ---------- staircases ----------
const stoneT = TX(256, 256, (g, w, h) => { g.fillStyle = '#56565e'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.22); cracks(g, w, h, 3, 'rgba(0,0,0,.3)'); }, [1, 1]);
const stoneM = std(0xffffff, 0.85, 0.05, { map: stoneT }), wallM = std(0x24242a, 0.9);
const LCOL = { B: 0xffc83a, L: 0x3fe8d8 };
const numTex = n => canvasTex(128, 128, (g, w, h) => { g.font = '900 80px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(30,30,34,.85)'; g.fillText(String(n), w / 2, h / 2 + 6); });
const NUMS = []; for (let i = 1; i <= NS; i++) NUMS[i] = new THREE.MeshBasicMaterial({ map: numTex(i), transparent: true });
const GLOW = { B: [], L: [] };
for (const [k, z] of [['B', ZB], ['L', ZL], ['D', ZD]]) {
  for (let i = 1; i <= NS; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(STW, i * STH, LW), stoneM); b.position.y = -i * STH / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    if (k !== 'D') { const m = std(LCOL[k], 0.5, 0, { emissive: LCOL[k], emissiveIntensity: 0 }); const p = new THREE.Mesh(new THREE.BoxGeometry(STW * 0.98, 0.025, LW * 0.96), m); p.position.y = 0.012; g.add(p); GLOW[k][i] = m;
      const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), NUMS[i]); nm.rotation.y = -Math.PI / 2; nm.position.set(-STW / 2 - 0.005, -STH / 2, LW / 2 - 0.22); g.add(nm); }
    g.position.set((i - 0.5) * STW, i * STH, z); scene.add(g); } }
for (const z of [(ZB + ZL) / 2, (ZL + ZD) / 2]) for (let i = 1; i <= NS; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(STW, i * STH + 0.12, LG * 0.5), wallM); w.position.set((i - 0.5) * STW, (i * STH + 0.12) / 2, z); w.receiveShadow = true; scene.add(w); }
{ const W3 = 3 * LW + 2 * LG + 1; const base = new THREE.Mesh(new THREE.BoxGeometry(8, 0.6, W3 + 6), stoneM); base.position.set(-4, -0.3, 0); base.receiveShadow = true; scene.add(base);
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, TOPY2, W3), stoneM); top.position.set(TOPX + 3, TOPY2 / 2, 0); top.receiveShadow = true; scene.add(top);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, W3), std(0x2a2a31, 0.9)); back.position.set(TOPX + 5.6, TOPY2 + 3, 0); back.receiveShadow = true; scene.add(back); }
// door in the back wall
const DOORZ = 1.3, doorM = std(0x6a2e1c, 0.6), DOOR = new THREE.Group(); DOOR.position.set(TOPX + 5.44, TOPY2, DOORZ - 0.55); scene.add(DOOR);
{ const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.1), doorM); p.position.set(0, 1.05, 0.55); p.castShadow = true; DOOR.add(p);
  for (const [y, h] of [[1.5, 0.7], [0.55, 0.7]]) { const pn = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.8), std(0x823c26, 0.5)); pn.position.set(-0.04, y, 0.55); DOOR.add(pn); }
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), MET(0xd8b050)); kn.position.set(-0.07, 1.02, 0.95); DOOR.add(kn);
  const fr = std(0x3a1a10, 0.7); for (const [y, z, h, d] of [[TOPY2 + 2.15, DOORZ, 0.1, 1.3], [TOPY2 + 1.05, DOORZ - 0.6, 2.1, 0.1], [TOPY2 + 1.05, DOORZ + 0.6, 2.1, 0.1]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, d), fr); f.position.set(TOPX + 5.44, y, z); scene.add(f); }
  const lt = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); lt.rotation.y = -Math.PI / 2; lt.position.set(TOPX + 5.47, TOPY2 + 1.05, DOORZ); scene.add(lt); }
// table + plate
{ const tm = std(0x8a5a34, 0.55); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 32), tm); top.position.set(TABX, TABY - 0.025, ZM); top.castShadow = top.receiveShadow = true; scene.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, TABY - TOPY2, 12), tm); leg.position.set(TABX, (TABY + TOPY2) / 2, ZM); leg.castShadow = true; scene.add(leg);
  const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.04, 20), tm); ft.position.set(TABX, TOPY2 + 0.02, ZM); scene.add(ft);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.02, 32), std(0xf4f4f0, 0.3)); pl.position.set(TABX - 0.05, TABY + 0.01, ZM); scene.add(pl); }
// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0x9aa0c0, 0x141010, 0.6); scene.add(hemi);
const keyL = new THREE.DirectionalLight(0xeef0ff, 1.5); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); Object.assign(keyL.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 }); keyL.shadow.bias = -0.0004; scene.add(keyL, keyL.target);
const LLB = new THREE.PointLight(LCOL.B, 6, 5, 1.5), LLL = new THREE.PointLight(LCOL.L, 6, 5, 1.5); scene.add(LLB, LLL);
const SPOTL = new THREE.SpotLight(0xffe0b0, 120, 30, 0.3, 0.5, 1.2); SPOTL.position.set(TABX, TOPY2 + 9, ZM); SPOTL.target.position.set(TABX, TABY, ZM); SPOTL.castShadow = true; scene.add(SPOTL, SPOTL.target);
const DOORL = new THREE.PointLight(0xffd8a0, 0, 6, 1.5); DOORL.position.set(TOPX + 4.9, TOPY2 + 1.4, DOORZ); scene.add(DOORL);
// ---------- characters (reference-style white sticks with headbands) ----------
const BB = hero, LB = makeChar(false), MOM = makeChar(false); BB.acc = null; ALL = [BB, LB, MOM];
setBulk(LB, 0.04); setBulk(MOM, 0.08);
BB.root.scale.setScalar(1.12); BB.sz = 1.12; LB.root.scale.setScalar(0.9); LB.sz = 0.9; MOM.root.scale.setScalar(1.18); MOM.sz = 1.18;
dressUp(BB, { hair: 'none', band: '#ffc83a', eye: '#3a2a1a' }); dressUp(LB, { hair: 'none', band: '#3fe8d8', eye: '#2a5a8a' }); dressUp(MOM, { hair: 'bun', hairCol: '#5a3220', top: '#ff7aa8', sl: '#ff7aa8', eye: '#4a3a2a' });
for (const c of ALL) { c.glowCol = 'rgba(255,255,255,0.22)'; c.glowK = 0.3; }
const xOf = s => (s - 0.5) * STW;
const yOf = s => { if (s <= 0) return 0; if (s >= NS) return TOPY2; const i = Math.floor(s), fr = s - i; return STH * (i + ease(clamp((fr - 0.3) / 0.35))); };
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lk = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
// ---------- timeline ----------
const T_GO = 2.6, T_BAN = 3.6, T_SLIP = 4.4, T_SLID = 5.4, T_UP = 6.1, T_BRK = 8.0, T_OUCH = 8.8, T_HOP1 = 10.4, T_TOP = 16.5, T_DIVE = 16.9, T_BONK = 17.6, T_FLOOR = 18.25, T_SIT0 = 19.4, T_SIT1 = 19.95;
const T_SNATCH = 17.45, T_GULP = 20.9, T_DOOR = 22.6, T_POINT = 23.9;
const KB = [[0, 0], [T_GO, 0], [T_SLIP, 4.6], [T_SLID, 1.8], [T_UP, 1.8], [7.7, 5.6], [8.3, 5.6], [11.0, 12.4], [12.8, 16.4], [T_TOP, NS]];
const KL = [[0, 0], [T_GO, 0], [3.3, 1.6], [3.9, 1.6], [6.0, 6.4], [T_OUCH, 12.4], [T_HOP1, 12.9], [11.0, 14.0], [12.8, 16.4], [T_TOP, NS]];
const sB = t => lk(KB, t), sL = t => lk(KL, t);
const BANS = 5.0, BRKS = 12.5;
const maxS = (f, t) => { let m = 0; for (let u = 0; u <= t; u += 0.1) m = Math.max(m, f(u)); return Math.max(m, f(t)); };
// poses
const THROWP = u => ({ lean: 0.1, head: -0.15, L: [0.35, -0.2, 0.1], R: [-0.25, -0.1, 0.1], aL: [0.6, 0.4, 0.4, 0], aR: [lerp(-1.4, 2.2, ease(clamp((u - 0.35) / 0.3))), 0.25, lerp(1.4, 0.2, clamp((u - 0.35) / 0.3)), 0] });
const LIEP = t => ({ lean: 0, head: 0.25, L: [0.4 + 0.2 * Math.sin(t * 13), -0.3, 0.16], R: [0.7 + 0.2 * Math.sin(t * 11 + 1), -0.5, 0.16], aL: [2.7 + 0.2 * Math.sin(t * 15), 0.7, 0.3, 0], aR: [2.5 + 0.2 * Math.sin(t * 12), 0.8, 0.3, 0] });
const HOPP = t => ({ lean: 0.25, head: 0.15, py: 0.07 * Math.abs(Math.sin(t * 9)), L: [-0.3, -2.0, 0.12], R: [0.2, -0.25 - 0.3 * Math.abs(Math.sin(t * 9)), 0.1], aL: [0.2, 0.5, 1.2, 0], aR: [-0.2, 0.4, 1.3, 0] });
const DIVEP = { lean: 0, head: 0.45, L: [-0.15, -0.35, 0.1], R: [0.05, -0.7, 0.1], aL: [3.0, 0.2, 0.1, 0], aR: [3.0, 0.2, 0.1, 0] };
const DAZEP = t => ({ lean: 0, head: 0.15, L: [0.2, -0.3, 0.18], R: [0.4, -0.6, 0.2], aL: [1.3, 1.3, 0.4, 0], aR: [1.5, 1.2, 0.5, 0] });
const SITF = t => ({ ...SITG(t), py: 0, lean: -0.05, head: 0.05 });
const YELLP = t => ({ lean: 0.05, head: 0.1, L: [0.05, 0, 0.1], R: [-0.05, 0, 0.1], aL: [0.3, 0.9, 2.2, 0], aR: [2.3 + 0.15 * Math.sin(t * 9), 0.2, 0.1, 0] });
const HIPS = t => ({ lean: 0.08, head: 0.1 + 0.05 * Math.sin(t * 7), L: [0.05, 0, 0.12], R: [-0.05, 0, 0.12], aL: [0.4, 0.9, 2.3, 0], aR: [0.4, 0.9, 2.3, 0] });
const C_HIT = [TABX - 0.75, TOPY2 + 1.05, ZM];
// one brother: runs his stairs, then the dive / flip / sit sequence on the landing
function brother(c, z, sf, side, t, extra) {
  const s = sf(t), ph = s * Math.PI;
  if (t < T_GO) { const look = win(t, 1.4, 2.5, 0.2); c.faceYaw = side * 1.1 * look; c.mood = look > 0.5 ? 'smirk' : 'det'; runAt(c, xOf(0) - 0.4, z, { ...STAND, lean: 0.12 + 0.1 * prog(t, 2.2, 2.6), L: [0.25, -0.4, 0.1], R: [-0.2, -0.2, 0.1] }, [1, 0, 0], 0); return; }
  if (extra && extra(t, s)) return;
  if (t < T_TOP) { const p = gaitPose(ph, true); p.lean = 0.32; p.head = -0.12; const sp = 1; c.mood = 'det'; c.sweat = prog(t, 11, 13) * 0.8; runAt(c, xOf(s), z, p, [1, 0, 0], yOf(s)); return; }
  if (t < T_DIVE) { const u = prog(t, T_TOP, T_DIVE); const p = gaitPose(ph + u * 4, true); p.lean = 0.45; c.mood = 'yell'; runAt(c, TOPX + 0.55 * u, z + (ZM - z) * 0.1 * u, p, nrm3([1, 0, (ZM - z) * 0.2]), TOPY2); return; }
  const P0 = [TOPX + 0.55, TOPY2 + 0.92 * c.sz, z + (ZM - z) * 0.1]; const dx = C_HIT[0] - P0[0], dz = C_HIT[2] - P0[2], L = Math.hypot(dx, dz); const P1 = [C_HIT[0] - dx / L * 0.85 * c.sz, C_HIT[1] - 0.05, C_HIT[2] - dz / L * 0.85 * c.sz + side * 0.06];
  const PX = TOPX + 1.6 + side * 0.4; const P2 = [PX - 0.05, TOPY2 + 0.14, z + (ZM - z) * 0.3], P3 = [PX, TOPY2 + 0.2 * c.sz, z + (ZM - z) * 0.3];
  let pos, th, pose, zc = 0;
  if (t < T_BONK) { const u = prog(t, T_DIVE, T_BONK); pos = [lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) + 0.25 * Math.sin(Math.PI * u), lerp(P0[2], P1[2], u)]; th = lerp(Math.PI / 2, 0.12, ease(prog(t, T_DIVE, T_DIVE + 0.25))); zc = dz / L * 0.6; pose = mixPose(gaitPose(ph, true), DIVEP, ease(prog(t, T_DIVE, T_DIVE + 0.2))); c.mood = 'yell'; }
  else if (t < T_FLOOR) { const u = prog(t, T_BONK, T_FLOOR); pos = [lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u) + 0.35 * Math.sin(Math.PI * u), lerp(P1[2], P2[2], u)]; th = lerp(0.12, Math.PI, easeOut(u)); pose = mixPose(DIVEP, DAZEP(t), u); c.mood = 'dizzy'; }
  else if (t < T_SIT0) { pos = P2; th = Math.PI; pose = DAZEP(t); c.mood = 'dizzy'; }
  else { const u = ease(prog(t, T_SIT0, T_SIT1)); pos = [lerp(P2[0], P3[0], u), lerp(P2[1], P3[1], u), P2[2]]; th = lerp(Math.PI, Math.PI / 2, u); pose = mixPose(DAZEP(t), SITF(t), u); c.mood = t < T_SIT1 ? 'dizzy' : 'calm'; }
  const up = nrm3([Math.cos(th), Math.sin(th), zc]), fwd = [Math.sin(th), -Math.cos(th), 0];
  if (t > T_SIT1) { const pt = ease(prog(t, T_POINT, T_POINT + 0.3)); pose = { ...pose, aR: [lerp(0.6, 1.55, pt), lerp(0.6, 0.05, pt), lerp(0.3, 0.05, pt), 0] }; c.faceYaw = 0; }
  if (t > T_POINT && side > 0) { const yaw = Math.PI * ease(prog(t, T_POINT - 0.2, T_POINT + 0.2)); pelAt(c, pos, pose, [Math.cos(yaw), 0, -Math.sin(yaw)], [0, 1, 0]); return; }
  pelAt(c, pos, pose, fwd, up);
}
function placeAll(t) {
  for (const c of ALL) { c.faceYaw = 0; c.gx = undefined; c.gy = 0; c.sweat = 0; c.hb = 0; c.hsw = 0; c.speed = 0; c.tagA = 1; c.mood = 'calm'; }
  BB.tag = 'BIG BRO'; BB.tagCol = '#ffc83a'; LB.tag = 'LIL BRO'; LB.tagCol = '#3fe8d8'; for (const c of [BB, LB]) c.tagA = 1 - win(t, 11.8, 13.2, 0.1) - prog(t, T_DIVE - 0.2, T_DIVE) * (1 - prog(t, T_DOOR, T_DOOR + 0.4));
  brother(BB, ZB, sB, -1, t, (t, s) => {
    if (t >= T_SLIP && t < T_UP) { const ph0 = 4.6 * Math.PI; let pos, th, pose; const fall = ease(prog(t, T_SLIP, T_SLIP + 0.3));
      if (t < T_SLID) { const u = prog(t, T_SLIP + 0.25, T_SLID); const ss = lerp(4.6, 1.8, easeOut(u)); pos = [xOf(ss), yOf(Math.ceil(ss)) + 0.16 + 0.35 * (1 - fall) + 0.04 * Math.abs(Math.sin(u * 18)), ZB]; th = lerp(Math.PI / 2, Math.PI - 0.32, fall); pose = mixPose(FLAIL_P, LIEP(t), fall); BB.mood = 'shock'; }
      else { const u = ease(prog(t, T_SLID, T_UP)); pos = [xOf(1.8), lerp(yOf(2) + 0.16, yOf(1.8) + 0.92 * BB.sz, u), ZB]; th = lerp(Math.PI - 0.32, Math.PI / 2, u); pose = mixPose(LIEP(t), STAND, u); BB.mood = 'yell'; }
      pelAt(BB, pos, pose, [Math.sin(th), -Math.cos(th), 0], [Math.cos(th), Math.sin(th), 0]); return true; }
    if (t >= 7.7 && t < 8.3) { BB.mood = 'smirk'; runAt(BB, xOf(5.6), ZB, THROWP(prog(t, 7.7, 8.3)), nrm3([1, 0, -0.9]), yOf(5.6)); return true; }
    return false; });
  brother(LB, ZL, sL, 1, t, (t, s) => {
    if (t >= 3.3 && t < 3.9) { LB.mood = 'smirk'; runAt(LB, xOf(1.6), ZL, THROWP(prog(t, 3.3, 3.9)), nrm3([1, 0, 0.9]), yOf(1.6)); return true; }
    if (t >= T_OUCH && t < T_HOP1) { LB.mood = 'yell'; LB.sweat = 0.6; runAt(LB, xOf(s), ZL, HOPP(t), [1, 0, 0], yOf(s) + 0.04); return true; }
    if (t > T_SLIP && t < T_UP + 0.2) LB.mood = 'happy';
    return false; });
  if (t > 9.0 && t < 10.6 && BB.mood === 'det') BB.mood = 'happy';
  if (t > 11.8 && t < 13.2) { BB.faceYaw = 0.9; LB.faceYaw = -0.9; BB.mood = 'strain'; LB.mood = 'strain'; }
  if (t > 21.4 && t < T_POINT) { BB.mood = 'shock'; LB.mood = 'shock'; }
  if (t > T_POINT) { BB.mood = 'yell'; LB.mood = 'yell'; }
  // mom: bottom at the start, then out of the door at the end
  if (t < 3.8 || COVER2) { const w = COVER2 ? 0 : prog(t, 2.7, 3.8); MOM.mood = 'yell'; MOM.tag = 'MOM'; MOM.tagCol = '#ff7aa8';
    if (COVER2) runAt(MOM, -1.3, ZM + 0.9, YELLP(t), nrm3([0.75, 0, 0.65]), 0); else if (w <= 0) runAt(MOM, -3.0, ZM, YELLP(t), nrm3([1, 0, -0.5]), 0); else { const p = walkPose(t * 9); runAt(MOM, -3.0 - 2.5 * w, ZM + 1.0 * w, p, nrm3([-1, 0, 0.6]), 0); } }
  else if (t > T_DOOR + 0.3) { const u = ease(prog(t, T_DOOR + 0.3, T_DOOR + 1.2)); MOM.tag = 'MOM'; MOM.tagCol = '#ff7aa8'; MOM.mood = 'yell';
    runAt(MOM, lerp(TOPX + 5.6, TOPX + 4.3, u), DOORZ, u < 1 ? walkPose(t * 9) : HIPS(t), [-1, 0, 0], TOPY2); }
  if (COVER3) { const RP = (s) => ({ lean: 0.32, head: -0.05, L: [0.55, 0, 0.12], R: [-0.35, 0, 0.12], aL: [1.15, 0.25, 0.35, 0], aR: [1.45, 0.1, 0.08, 0] });
    BB.tagA = 0; LB.tagA = 0; MOM.root.visible = false; BB.mood = 'yell'; LB.mood = 'yell'; BB.faceYaw = 0.5; LB.faceYaw = -0.5;
    runAt(BB, TABX - 0.8, ZM + 0.1, RP(1), nrm3([1, 0, 0.25]), TOPY2); runAt(LB, TABX + 0.78, ZM + 0.1, RP(-1), nrm3([-1, 0, 0.25]), TOPY2); }
}
// dog (2D, reference-style white with an outline)
const COVER = qs.get('cover') === '1', COVER2 = qs.get('cover') === '2', COVER3 = qs.get('cover') === '3';
const CV2 = () => { const v = (qs.get('cv') || '-3,9,12,4,3.5,0,60').split(',').map(Number); return { cp: v.slice(0, 3), look: v.slice(3, 6), fov: v[6] }; };
function dogState(t) {
  if (COVER3) return { x: TABX + 0.05, y: TOPY2, z: ZM + 0.6, f: [-0.25, -1], st: 'sit' };
  if (COVER) return { x: TABX - 1.0, y: TOPY2, z: ZM - 0.6, f: [0.2, 1], st: 'sit' };
  if (t < 1.0) return { x: xOf(0) - 0.3, y: 0, z: ZD, f: [1, 0], st: 'sit' };
  if (t < 15.0) { const s = NS * (t - 1.0) / 14.0; return { x: xOf(s), y: yOf(s) + 0.04 * Math.abs(Math.sin(s * Math.PI)), z: ZD, f: [1, 0], st: 'walk', ph: s * Math.PI }; }
  if (t < 16.0) { const u = ease(prog(t, 15, 16)); return { x: lerp(TOPX + 0.2, TABX + 0.75, u), y: TOPY2, z: lerp(ZD, ZM - 0.35, u), f: [1, 0.5], st: 'walk', ph: t * 14 }; }
  if (t < 17.2) return { x: TABX + 0.75, y: TOPY2, z: ZM - 0.35, f: [-1, 0], st: 'sit' };
  if (t < 17.55) { const u = prog(t, 17.2, 17.55); return { x: lerp(TABX + 0.75, TABX + 0.33, u), y: arcY(t, 17.2, 17.55, TOPY2, TABY, 0.55), z: lerp(ZM - 0.35, ZM - 0.33, u), f: [-1, 0], st: 'jump' }; }
  return { x: TABX + 0.33, y: TABY, z: ZM - 0.33, f: [-1, 0.25], st: 'sit' };
}
let DOGQ = null;
function drawDog(t) { const D = dogState(t); const q = scrW(D.x, D.y, D.z); if (q.z > 1) return; const k = kAt(q) * 0.95; DOGQ = { q, k };
  const q2 = scrW(D.x + D.f[0] * 0.3, D.y, D.z + D.f[1] * 0.3); const s = Math.sign(q2.x - q.x) || 1; const ol = Math.max(2.2, 0.03 * k);
  const chew = t > T_SNATCH && t < T_GULP ? Math.abs(Math.sin(t * 14)) : 0, wag = Math.sin(t * (t > 20 ? 22 : 12));
  octx.save(); octx.translate(q.x, q.y); octx.scale(s * k, k); octx.lineJoin = 'round'; octx.lineCap = 'round';
  const W0 = '#f6f6f8', DK = DARK, BR = '#a0643a'; const lw = ol / k;
  const shp = (fn, fill) => { octx.beginPath(); fn(); octx.lineWidth = lw * 2; octx.strokeStyle = DK; octx.stroke(); octx.fillStyle = fill; octx.fill(); };
  const sit = D.st === 'sit', jump = D.st === 'jump', ph = D.ph || 0;
  // shadow
  octx.fillStyle = 'rgba(0,0,0,.3)'; octx.beginPath(); octx.ellipse(0, 0.01, 0.3, 0.05, 0, 0, 7); octx.fill();
  const bodyC = sit ? [-0.04, -0.3] : [0, -0.3 - (jump ? 0.03 : 0)], bodyR = sit ? -0.75 : (jump ? -0.25 : 0);
  // legs
  const leg = (x0, y0, a, len, bend) => { const x1 = x0 + Math.sin(a) * len, y1 = y0 + Math.cos(a) * len; octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x1 + bend, y1); octx.lineWidth = lw * 2 + 0.065; octx.strokeStyle = DK; octx.stroke(); octx.lineWidth = 0.065; octx.strokeStyle = W0; octx.stroke(); };
  if (sit) { leg(0.12, -0.32, 0.05, 0.31, 0); leg(0.2, -0.32, -0.05, 0.31, 0); }
  else { const sw = jump ? 0.7 : 0.45; leg(-0.16, -0.25, sw * Math.sin(ph), 0.24, 0); leg(-0.08, -0.25, -sw * Math.sin(ph), 0.24, 0); leg(0.14, -0.25, -sw * Math.sin(ph + 0.5), 0.24, 0); leg(0.21, -0.25, sw * Math.sin(ph + 0.5), 0.24, 0); }
  // tail
  octx.save(); octx.translate(bodyC[0] - (sit ? 0.12 : 0.25), bodyC[1] + (sit ? 0.18 : -0.03)); octx.rotate(-0.9 + 0.45 * wag); octx.beginPath(); octx.moveTo(0, 0); octx.quadraticCurveTo(-0.12, -0.04, -0.17, -0.16); octx.lineWidth = lw * 2 + 0.05; octx.strokeStyle = DK; octx.stroke(); octx.lineWidth = 0.05; octx.strokeStyle = W0; octx.stroke(); octx.restore();
  // body
  octx.save(); octx.translate(...bodyC); octx.rotate(bodyR); shp(() => octx.ellipse(0, 0, 0.26, 0.135, 0, 0, 7), W0);
  octx.fillStyle = BR; octx.beginPath(); octx.ellipse(-0.06, -0.05, 0.09, 0.06, 0.3, 0, 7); octx.fill(); octx.restore();
  if (sit) { shp(() => octx.ellipse(-0.14, -0.1, 0.13, 0.09, 0, 0, 7), W0); }
  // head
  const hx = sit ? 0.16 : 0.29, hy = sit ? -0.6 : -0.46 - (jump ? 0.05 : 0);
  octx.save(); octx.translate(hx, hy); octx.rotate(sit ? -0.05 : 0.05);
  octx.fillStyle = '#e8243a'; octx.fillRect(-0.12, 0.06, 0.15, 0.04);
  shp(() => octx.arc(0, 0, 0.12, 0, 7), W0); shp(() => octx.ellipse(0.12, 0.035 + chew * 0.01, 0.085, 0.06, 0, 0, 7), W0);
  octx.fillStyle = BR; octx.beginPath(); octx.ellipse(-0.02, -0.03, 0.06, 0.05, 0.4, 0, 7); octx.fill();
  octx.fillStyle = '#16161a'; octx.beginPath(); octx.arc(0.2, 0.015, 0.025, 0, 7); octx.fill();
  const happy = t > 21.0; octx.fillStyle = '#16161a'; if (happy) { octx.lineWidth = 0.02; octx.strokeStyle = '#16161a'; octx.beginPath(); octx.arc(0.03, -0.02, 0.028, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); } else { octx.beginPath(); octx.arc(0.035, -0.025, 0.026, 0, 7); octx.fill(); octx.fillStyle = '#fff'; octx.beginPath(); octx.arc(0.027, -0.034, 0.009, 0, 7); octx.fill(); }
  // ear
  octx.save(); octx.translate(-0.07, -0.08); octx.rotate(0.5 + 0.15 * Math.sin(t * 6) + (jump ? -0.6 : 0)); shp(() => octx.ellipse(0, 0.06, 0.045, 0.085, 0, 0, 7), BR); octx.restore();
  // mouth: slice / tongue
  if (!COVER && !COVER3 && t > T_SNATCH && t < T_GULP) { octx.save(); octx.translate(0.17, 0.08); octx.rotate(0.9 - chew * 0.15); drawSlice(0, 0, 0.26, 0, lw); octx.restore(); }
  if (t > T_GULP + 0.25 && t < T_GULP + 1.1) { const lu = Math.sin(prog(t, T_GULP + 0.25, T_GULP + 1.1) * Math.PI * 2); octx.fillStyle = '#ff6a8a'; octx.beginPath(); octx.ellipse(0.16 + 0.03 * lu, 0.08, 0.035, 0.05, 0.3, 0, 7); octx.fill(); }
  octx.restore(); octx.restore();
}
function drawSlice(x, y, sz, rot, lw) { octx.save(); octx.translate(x, y); octx.rotate(rot); octx.lineJoin = 'round';
  octx.beginPath(); octx.moveTo(0, -sz * 0.5); octx.lineTo(sz * 0.42, sz * 0.42); octx.quadraticCurveTo(0, sz * 0.58, -sz * 0.42, sz * 0.42); octx.closePath(); octx.lineWidth = lw * 2; octx.strokeStyle = DARK; octx.stroke();
  const g = octx.createLinearGradient(0, -sz * 0.5, 0, sz * 0.4); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#ffb52e'); octx.fillStyle = g; octx.fill();
  octx.fillStyle = '#d98a3a'; octx.beginPath(); octx.moveTo(sz * 0.44, sz * 0.4); octx.quadraticCurveTo(0, sz * 0.6, -sz * 0.44, sz * 0.4); octx.quadraticCurveTo(0, sz * 0.72, sz * 0.44, sz * 0.4); octx.fill(); octx.stroke();
  octx.fillStyle = '#e0322e'; for (const [px, py, r] of [[0, -0.08, 0.07], [-0.14, 0.22, 0.075], [0.15, 0.2, 0.065], [0.02, 0.32, 0.05]]) { octx.beginPath(); octx.arc(px * sz, py * sz, r * sz, 0, 7); octx.fill(); }
  octx.restore(); }
function drawPizzaOnPlate(t) { if (t > T_SNATCH && !COVER && !COVER3) { const q = scrW(TABX - 0.05, TABY + 0.03, ZM); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.fillStyle = '#d98a3a'; for (let i = 0; i < 6; i++) { octx.beginPath(); octx.arc(q.x + (rnd(i) - 0.5) * 0.2 * k, q.y + (rnd(i + 4) - 0.5) * 0.06 * k, 0.012 * k, 0, 7); octx.fill(); } octx.restore(); return; }
  const q = scrW(TABX - 0.05, TABY + (COVER3 ? 0.3 : 0.09), ZM); if (q.z > 1) return; const k = kAt(q) * (COVER3 ? 2.3 : 1);
  octx.save(); octx.globalCompositeOperation = 'lighter'; const gl = octx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 0.5 * k); gl.addColorStop(0, 'rgba(255,200,90,0.45)'); gl.addColorStop(1, 'rgba(255,140,40,0)'); octx.fillStyle = gl; octx.fillRect(q.x - k, q.y - k, 2 * k, 2 * k); octx.restore();
  drawSlice(q.x, q.y, 0.26 * k, COVER3 ? -0.15 : -0.35, Math.max(2, 0.012 * k));
  octx.save(); octx.strokeStyle = 'rgba(255,255,255,.45)'; octx.lineWidth = Math.max(2, 0.012 * k); octx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; octx.globalAlpha = Math.sin(p * Math.PI) * 0.7; const sx = q.x + (i - 1) * 0.06 * k; octx.beginPath(); octx.moveTo(sx, q.y - 0.12 * k - p * 0.2 * k); octx.bezierCurveTo(sx + 0.03 * k, q.y - 0.18 * k - p * 0.2 * k, sx - 0.03 * k, q.y - 0.22 * k - p * 0.2 * k, sx, q.y - 0.28 * k - p * 0.2 * k); octx.stroke(); } octx.restore();
  if (t < 1.4 && !CLEAN) { octx.save(); octx.globalAlpha = win(t, 0.2, 1.3, 0.15); text('THE LAST SLICE', q.x, q.y - 0.5 * k, 40, 900, '#ffd36a', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.restore(); } }
// props: banana peel + lego brick
function drawProps(t) {
  const prop = (x0, y0, z0, x1, y1, z1, t0, t1, kind) => { if (t < t0) return; let x, y, z, rot; if (t < t1) { const u = prog(t, t0, t1); x = lerp(x0, x1, u); z = lerp(z0, z1, u); y = lerp(y0, y1, u) + 1.0 * 4 * u * (1 - u); rot = u * 9; } else { x = x1; y = y1; z = z1; rot = 0; }
    const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.translate(q.x, q.y); octx.rotate(rot); octx.lineWidth = Math.max(2, 0.012 * k); octx.strokeStyle = DARK; octx.lineJoin = 'round';
    if (kind === 'banana') { octx.fillStyle = '#ffd83a'; for (const a of [-0.9, 0, 0.9]) { octx.save(); octx.rotate(a); octx.beginPath(); octx.ellipse(0, -0.06 * k, 0.03 * k, 0.07 * k, 0, 0, 7); octx.fill(); octx.stroke(); octx.restore(); } octx.fillStyle = '#7a5a20'; octx.beginPath(); octx.arc(0, 0, 0.018 * k, 0, 7); octx.fill(); }
    else { octx.fillStyle = '#e8243a'; octx.beginPath(); octx.roundRect(-0.07 * k, -0.04 * k, 0.14 * k, 0.07 * k, 0.01 * k); octx.fill(); octx.stroke(); for (const sx of [-0.035, 0.035]) { octx.beginPath(); octx.roundRect((sx - 0.02) * k, -0.065 * k, 0.04 * k, 0.03 * k, 0.006 * k); octx.fill(); octx.stroke(); } }
    octx.restore(); };
  if (t < T_SLIP + 0.3) prop(xOf(1.6) + 0.2, yOf(1.6) + 1.1, ZL + 0.3, xOf(BANS), yOf(BANS) + 0.03, ZB, T_BAN, T_BAN + 0.45, 'banana');
  else if (t < T_SLID) prop(0, 0, 0, xOf(BANS) - 0.4 * prog(t, T_SLIP, T_SLID), yOf(BANS) + 0.03 + 0.3 * Math.sin(prog(t, T_SLIP, T_SLID) * Math.PI), ZB, 0, 0, 'banana');
  if (t < T_OUCH + 0.1) prop(xOf(5.6) + 0.2, yOf(5.6) + 1.2, ZB - 0.3, xOf(BRKS), yOf(BRKS) + 0.04, ZL, T_BRK, T_BRK + 0.5, 'brick');
}
// comic text / bubbles
function pop(s, x, y, z, t0, t1, col, size = 46, rot = -0.1, dy = 0) { if (t < t0 || t > t1 || CLEAN) return; const q = scrW(x, y + (COVER2 ? 0.32 : 0), z); if (q.z > 1) return; const d = T_ - t0, sc = 1 + 0.6 * Math.exp(-d * 9);
  octx.save(); octx.globalAlpha = 1 - prog(T_, t1 - 0.2, t1); octx.translate(q.x, q.y - dy); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px Inter, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = 9; octx.strokeStyle = '#111'; octx.strokeText(s, 0, 0); octx.fillStyle = col; octx.fillText(s, 0, 0); octx.restore(); }
let t = 0;
function bubble(s, x, y, z, t0, t1, size = 40) { if (T_ < t0 || T_ > t1 || CLEAN) return; const q = scrW(x, y, z); if (q.z > 1) return; const a = win(T_, t0, t1, 0.12), sc = 0.7 + 0.3 * easeOut(prog(T_, t0, t0 + 0.15));
  octx.save(); octx.globalAlpha = a; octx.font = `900 ${size}px Inter, sans-serif`; const w = octx.measureText(s).width + 50, h = size + 34; const bxx = clamp(q.x, w / 2 + 24, W - w / 2 - (TT ? 150 : 24)); octx.translate(bxx, q.y); octx.scale(sc, sc); const tx0 = q.x - bxx;
  octx.fillStyle = '#fff'; octx.strokeStyle = '#111'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -h - 40, w, h, 22); octx.moveTo(tx0 - 14, -42); octx.lineTo(tx0 + 4, -6); octx.lineTo(tx0 + 18, -42); octx.fill(); octx.stroke();
  octx.fillStyle = '#fff'; octx.fillRect(tx0 - 12, -46, 28, 8); octx.fillStyle = '#111'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, 0, -h / 2 - 40); octx.restore(); }
function headOf(c) { c.root.updateMatrixWorld(true); c.neck.getWorldPosition(V3); return [V3.x, V3.y + 0.32 * c.sz, V3.z]; }
function comics(t) {
  const hb = BB.root.visible ? headOf(BB) : [0, 0, 0], hl = LB.root.visible ? headOf(LB) : [0, 0, 0], hm = MOM.root.visible ? headOf(MOM) : null;
  if (hm && t < 2.7) bubble('SHARE IT!', hm[0], hm[1] + 0.35, hm[2], 1.25, 2.6, 46);
  if (hm && COVER2) bubble('SHARE IT!', hm[0], hm[1] + 0.35, hm[2], t - 1, t + 1, 46);
  pop('HA HA', hl[0] + 0.3, hl[1] + 0.35, hl[2], 4.5, 5.9, '#3fe8d8', 44, -0.12);
  pop('SLIP!', hb[0], hb[1] + 0.2, hb[2], T_SLIP + 0.05, T_SLIP + 0.8, '#ffd83a', 56, 0.12);
  pop('OUCH!', hl[0], hl[1] + 0.35, hl[2], T_OUCH, T_OUCH + 1.1, '#ff4a5a', 60, -0.1);
  pop('HA HA', hb[0] + 0.3, hb[1] + 0.35, hb[2], 9.1, 10.4, '#ffc83a', 44, 0.1);
  pop('BONK!', C_HIT[0], C_HIT[1] + 0.45, C_HIT[2], T_BONK, T_BONK + 0.9, '#ffffff', 72, -0.08);
  pop('GULP', TABX + 0.1, TABY + 0.95, ZM - 0.33, T_GULP, T_GULP + 0.9, '#ffffff', 48, 0.1);
  pop('CLICK', TOPX + 5.4, TOPY2 + 2.4, DOORZ, T_DOOR, T_DOOR + 0.8, '#ff7aa8', 44, -0.1);
  if (hm && t > T_DOOR) bubble('WHO ATE THE PIZZA?!', hm[0], hm[1] + 0.35, hm[2], T_DOOR + 1.1, TEND, 38);
  if (t > T_SNATCH + 3.0 && DOGQ && !CLEAN) { const { q, k } = DOGQ; octx.save(); octx.globalAlpha = win(t, T_GULP - 0.4, TEND, 0.2); text('DOG', q.x, q.y - 0.95 * k, 34, 900, '#ffffff', 4, 1, 'center', 'rgba(0,0,0,.95)'); octx.restore(); }
  // anger mark on BB after the slip
  if (t > T_UP - 0.4 && t < 7.6 && !CLEAN) { const q = scrW(hb[0], hb[1] + 0.12, hb[2]); const k = kAt(q); octx.save(); octx.translate(q.x + 0.18 * k, q.y - 0.12 * k); octx.strokeStyle = '#ff2a3d'; octx.lineWidth = Math.max(3, 0.02 * k); octx.lineCap = 'round'; const s2 = 0.05 * k * (1 + 0.15 * Math.sin(t * 20));
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { octx.beginPath(); octx.moveTo(a * s2 * 0.3, b * s2); octx.quadraticCurveTo(a * s2 * 0.3, b * s2 * 0.3, a * s2, b * s2 * 0.3); octx.stroke(); } octx.restore(); }
  // electric glare between them
  if (t > 12.1 && t < 13.1 && !CLEAN) { const a = scrW(hb[0], hb[1] - 0.05, hb[2]), b = scrW(hl[0], hl[1] - 0.05, hl[2]); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.lineWidth = 5; octx.strokeStyle = 'rgba(255,240,140,0.9)'; octx.shadowColor = '#ffe070'; octx.shadowBlur = 20;
    octx.beginPath(); octx.moveTo(a.x, a.y); for (let i = 1; i < 8; i++) { const u = i / 8; octx.lineTo(lerp(a.x, b.x, u) + (rnd(i + Math.floor(t * 20)) - 0.5) * 40, lerp(a.y, b.y, u) + (rnd(i * 3 + Math.floor(t * 20)) - 0.5) * 40); } octx.lineTo(b.x, b.y); octx.stroke(); octx.restore(); }
  // dizzy stars
  if (t > T_BONK && t < T_SIT1 + 0.3 && !CLEAN) for (const h of [hb, hl]) { const q = scrW(h[0], h[1] + 0.05, h[2]); const k = kAt(q); if (q.z > 1 || k > 900) continue; octx.save(); for (let i = 0; i < 4; i++) { const a = t * 6 + i * Math.PI / 2; const sx = q.x + Math.cos(a) * 0.22 * k, sy = q.y - 0.12 * k + Math.sin(a) * 0.07 * k; octx.fillStyle = '#ffe060'; octx.strokeStyle = '#111'; octx.lineWidth = 3; octx.beginPath(); for (let j = 0; j < 10; j++) { const r = (j % 2 ? 0.02 : 0.05) * k, b = j * Math.PI / 5 - Math.PI / 2; octx.lineTo(sx + Math.cos(b) * r, sy + Math.sin(b) * r); } octx.closePath(); octx.fill(); octx.stroke(); } octx.restore(); }
}
// ---------- camera ----------
const midX = t => (xOf(sB(t)) + xOf(sL(t))) / 2;
const FX = smoothTable(t => Math.min(midX(t), TOPX), 40);
function follow(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); return { cp: [fx2 - 4.6, fy + 3.3, 7.0], look: [fx2 + 1.3, fy + 0.7, 0.4], fov: 50 }; }
const SHOTS = [[0, 'plate0'], [1.25, 'base'], [2.75, 'follow'], [7.55, 'bthrow'], [8.35, 'follow'], [11.8, 'glare'], [13.2, 'follow'], [16.75, 'dive'], [18.5, 'daze'], [19.7, 'plate'], [21.55, 'shock'], [22.45, 'end']];
function CAMF(t) { if (COVER2 || qs.get('cv')) return CV2(); if (COVER) return { cp: [TABX + 1.75, TABY + 0.8, ZM + 0.15], look: [TABX - 0.8, TABY + 0.45, ZM - 0.05], fov: 56 }; let k = SHOTS[0][1], t0 = 0; for (const [a, n] of SHOTS) if (t >= a) { k = n; t0 = a; } const u = t - t0;
  if (k === 'plate0') return { cp: [TABX - 1.5 + 0.3 * u, TABY + 0.75 - 0.1 * u, ZM + 1.4], look: [TABX, TABY + 0.1, ZM], fov: 36 };
  if (k === 'base') return { cp: [-2.0 - 0.2 * u, 2.5, 7.0], look: [-1.45, 1.0, 0.6], fov: 54 };
  if (k === 'follow') return follow(t);
  if (k === 'bthrow') { const x = xOf(5.6), y = yOf(5.6); return { cp: [x + 2.4, y + 1.9, ZB + 1.3], look: [x, y + 1.15, ZB - 0.2], fov: 44 }; }
  if (k === 'glare') { const x = midX(t), y = yOf(clamp(x / STW + 0.5, 0, NS)); return { cp: [x + 1.4 - 0.1 * u, y + 2.3, ZB + 2.6], look: [x - 0.1, y + 1.25, ZM], fov: 46 }; }
  if (k === 'dive') return { cp: [TOPX - 2.9 + 0.2 * u, TOPY2 + 2.0, ZM + 0.15], look: [TABX - 0.3, TOPY2 + 0.85, ZM], fov: 52 };
  if (k === 'daze') return { cp: [TOPX - 0.8, TOPY2 + 2.6, ZM + 3.6], look: [TOPX + 1.6, TOPY2 + 0.3, ZM], fov: 48 };
  if (k === 'plate') { const v = ease(prog(t, 20.2, 20.85)); return { cp: [TABX - 1.8, TABY + 0.5 + 0.2 * v, ZM + 0.6], look: [TABX - 0.05 + 0.3 * v, TABY + 0.02 + 0.5 * v, ZM - 0.2 * v], fov: lerp(36, 40, v) }; }
  if (k === 'shock') return { cp: [TOPX + 4.1, TOPY2 + 1.8, ZM + 3.0], look: [TOPX + 1.6, TOPY2 + 0.6, ZM + 0.1], fov: 50 };
  return { cp: [TOPX + 2.7, TOPY2 + 2.4, ZM + 6.6 + 0.1 * u], look: [TOPX + 2.75, TOPY2 + 0.8, ZM], fov: 56 };
}
// ---------- events / env ----------
function events(t) {
  if (t > T_SLIP && t < T_SLIP + 1.4) fx.push(['dust', xOf(4.2), yOf(4.2), ZB, T_SLIP + 0.3, 0.6, '170,170,180']);
  if (t > T_BONK && t < T_BONK + 1) fx.push(['burst', C_HIT[0], C_HIT[1] + 0.1, C_HIT[2], T_BONK, 46, '#ffe070', 0.9]);
  if (t > T_FLOOR && t < T_FLOOR + 1.4) fx.push(['dust', TOPX + 1.5, TOPY2, ZM, T_FLOOR, 0.8, '170,170,180']);
  if (t > 17.2 && t < 18.2) fx.push(['dust', TABX + 0.75, TOPY2, ZM - 0.35, 17.2, 0.4, '170,170,180']);
}
SHAKE = t => 0.004 + 0.04 * pulse(t, T_SLIP + 0.3, 0.25) + 0.07 * pulse(t, T_BONK, 0.3) + 0.04 * pulse(t, T_FLOOR, 0.25);
function setEnv(t) { const fx2 = tb(FX, t), fy = yOf(clamp(fx2 / STW + 0.5, 0, NS)); keyL.position.set(fx2 - 6, fy + 10, 8); keyL.target.position.set(fx2, fy, 0); keyL.shadow.camera.updateProjectionMatrix();
  const b = Math.min(sB(t), NS), l = Math.min(sL(t), NS); LLB.position.set(xOf(b), yOf(b) + 1.0, ZB); LLL.position.set(xOf(l), yOf(l) + 1.0, ZL);
  const mb = maxS(sB, Math.min(t, T_TOP)), ml = maxS(sL, Math.min(t, T_TOP));
  for (let i = 1; i <= NS; i++) { GLOW.B[i].emissiveIntensity = i <= mb + 0.3 ? 1.5 + 1.5 * Math.exp(-Math.max(0, t - (i / Math.max(1, mb)) * 0)) * 0 : 0; GLOW.L[i].emissiveIntensity = i <= ml + 0.3 ? 1.5 : 0; }
  const dO = ease(prog(t, T_DOOR, T_DOOR + 0.5)); DOOR.rotation.y = -1.6 * dO; DOORL.intensity = 8 * dO; }
window.renderFrame = function (tt) {
  t = tt; frameBegin(tt); fx = []; fx2 = []; reset(); placeAll(tt); setEnv(tt); events(tt);
  render3D(CAMF(tt), SHAKE(tt), BLOOMK);
  drawFx(tt); drawPizzaOnPlate(tt); drawProps(tt); drawDog(tt); drawChars(tt); drawFx2(tt); comics(tt);
  vignette(0.45);
  overlay('#fff', 0.35 * pulse(tt, T_BONK, 0.12)); overlay('#000', Math.max(prog(tt, TEND - 0.8, TEND), tt < 0.08 ? 1 - tt / 0.08 : 0));
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
