// ================= BOAR MOUNTAIN — 3 hikers, a mountain slope, a herd of wild boars. 40 s =================
const D1 = 5, D2 = 33;
// ---------- layout ----------
const PE = 10, SE = 60, YS = -20, M0 = 68, M1 = 90, YV = -32, FX = 64, ROCKX = [40, 50];
const TREE = new THREE.Vector3(104.2, YV, 0);
const ss = u => u * u * (3 - 2 * u);
function gY(x, z = 0) {
  if (x < PE) return 0;
  if (x < SE) return YS * ss(prog(x, PE, SE));
  if (x < M0) return YS;
  if (x < M1) return YS + (YV - YS) * ss(prog(x, M0, M1));
  return YV; }
const slope = x => Math.atan2(gY(x + 0.2) - gY(x - 0.2), 0.4);

// ---------- textures ----------
const skyT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a70b8'); gr.addColorStop(0.55, '#9cc4e4'); gr.addColorStop(0.85, '#f0e0c0'); gr.addColorStop(1, '#f4d0a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const grassT = TX(512, 512, (g, w, h) => { g.fillStyle = '#5a8a32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = `hsl(${78 + Math.random() * 30},${40 + Math.random() * 20}%,${25 + Math.random() * 25}%)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 4 + Math.random() * 5); } });
const mudT = TX(512, 512, (g, w, h) => { g.fillStyle = '#6a4228'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,24,12' : '140,96,60'},.3)`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 30, 2 + Math.random() * 6, 0, 0, 7); g.fill(); } speck(g, w, h, 20000, 0.2); });
const furT = TX(256, 256, (g, w, h) => { g.fillStyle = '#3a2a20'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const x = Math.random() * w, y = Math.random() * h; g.strokeStyle = `rgba(${Math.random() < 0.4 ? '120,90,60' : '15,10,6'},${0.3 + Math.random() * 0.5})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + Math.random() * 8, y + (Math.random() - 0.5) * 4); g.stroke(); } });
const barkT = TX(256, 256, (g, w, h) => { g.fillStyle = '#5a4030'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,20,12' : '120,90,60'},.4)`; g.fillRect(Math.random() * w, 0, 2 + Math.random() * 5, h); } });

// ---------- terrain ----------
const groundM = std(0xffffff, 0.95, 0, { map: grassT, vertexColors: true, flatShading: true });
{ const xs = [], zs = []; for (let x = -50; x <= 150; x += 0.5) xs.push(x); for (let z = -60; z < -12; z += 3) zs.push(z); for (let z = -12; z <= 12; z += 0.6) zs.push(z); for (let z = 15; z <= 60; z += 3) zs.push(z);
  const pos = [], col = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { const y = gY(x, z) + (rnd(i * 3.1 + j * 7.7) - 0.5) * 0.15 + 0.4 * Math.sin(x * 0.3 + z * 0.4) * clamp((Math.abs(z) - 6) / 10); pos.push(x, y, z); uv.push(x / 6, z / 6);
    const k = 0.85 + 0.25 * rnd(i * 1.7 + j); const c = x > M0 - 1 && x < M1 + 1 ? [0.75, 0.6, 0.45] : [0.95, 1, 0.9]; col.push(c[0] * k, c[1] * k, c[2] * k); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, groundM); m.receiveShadow = true; scene.add(m); }
// mudslide strip
{ const xs = [], zs = []; for (let x = M0 - 1; x <= M1 + 2; x += 0.4) xs.push(x); for (let z = -7; z <= 7; z += 0.5) zs.push(z); const pos = [], uv = [], idx = []; const nz = zs.length;
  xs.forEach((x, i) => zs.forEach((z, j) => { const e = Math.min(1, (7 - Math.abs(z)) / 2); pos.push(x, gY(x) + 0.06 * e + 0.03 * Math.sin(x * 3 + z), z); uv.push(x / 4, z / 4); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = i * nz + j, b = a + nz; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, std(0xffffff, 0.28, 0.05, { map: mudT })); m.receiveShadow = true; scene.add(m); }
// mountains behind
{ const hm = std(0x7a8a9a, 0.95, 0, { flatShading: true }), sm = std(0xf4f6fa, 0.8, 0, { flatShading: true }); for (let i = 0; i < 12; i++) { const x = -60 + i * 20 + R(i) * 10, z = -90 - R(i + 1) * 40, h = 50 + R(i + 2) * 40; at(new THREE.Mesh(new THREE.ConeGeometry(h * 0.8, h, 6), hm), x, h / 2 - 30, z, false); const c = at(new THREE.Mesh(new THREE.ConeGeometry(h * 0.8 * 0.3, h * 0.3, 6), sm), x, h - 30 - h * 0.15 + 0.5, z, false); } }
// pine forest
const pineL = [std(0x2e5a2a, 0.9, 0, { flatShading: true }), std(0x3a6a30, 0.9, 0, { flatShading: true }), std(0x24482a, 0.9, 0, { flatShading: true })], trunkM = std(0xffffff, 0.9, 0, { map: barkT });
function pine(x, z, s) { const y = gY(x); const tr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.25 * s, 2 * s, 6), trunkM), x, y + s, z); for (let k = 0; k < 3; k++) at(new THREE.Mesh(new THREE.ConeGeometry((1.6 - k * 0.4) * s, 2.2 * s, 7), pineL[(k + Math.floor(x)) % 3]), x, y + (2 + k * 1.2) * s, z); }
for (let i = 0; i < 70; i++) { const x = -45 + R(i + 10) * 32; const z = (R(i + 11) - 0.5) * 50; if (x > -13 && Math.abs(z) < 7) continue; if (z > 2.5 && z < 14) continue; pine(x, z, 1 + R(i + 12) * 0.6); }
for (let i = 0; i < 90; i++) { const x = -10 + R(i + 100) * 150; const s_ = R(i + 101) < 0.5 ? -1 : 1; const z = s_ * (8 + R(i + 102) * 30); if (z > 0 && z < 16) continue; pine(x, z, 0.9 + R(i + 103) * 0.6); }
// rocks to jump on the slope + scattered stones
const rockM = std(0x8a8478, 0.9, 0, { flatShading: true });
for (const x of ROCKX) { const m = at(new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), rockM), x, gY(x) + 0.35, 0); m.scale.set(1.2, 0.8, 1.4); }
{ const L = []; for (let i = 0; i < 80; i++) { const x = -10 + R(i + 300) * 120; const z = (R(i + 301) - 0.5) * 22; if (Math.abs(z) < 2.2 || (z > 2.2 && z < 13)) continue; L.push([x, gY(x) + 0.1, z, R(i) * 3, 0, 0, 0.3 + R(i + 302) * 0.6, 0.6]); } instance(new THREE.DodecahedronGeometry(1, 0), rockM, L, true); }
// fence
const woodM = std(0x8a6a48, 0.85, 0, { flatShading: true });
const FENCE = []; { for (let z = -6; z <= 6.01; z += 1.5) { const p = bx(0.16, 1.3, 0.16, woodM, FX, YS + 0.6, z); FENCE.push({ m: p, p0: p.position.clone(), r0: p.rotation.clone(), z }); }
  for (const y of [0.5, 1.0]) for (let z = -6; z < 6; z += 1.5) { const r = bx(0.08, 0.12, 1.55, woodM, FX + 0.1, YS + y, z + 0.75); FENCE.push({ m: r, p0: r.position.clone(), r0: r.rotation.clone(), z: z + 0.75 }); } }
// tree with two branches
const TRG = new THREE.Group(); TRG.position.copy(TREE); scene.add(TRG);
{ const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 13, 8), trunkM); tr.position.y = 6.5; tr.castShadow = true; TRG.add(tr);
  for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + R(k) * 1.2, 0), pineL[k % 3]); m.position.set((R(k + 1) - 0.5) * 4, 11 + R(k + 2) * 3, (R(k + 3) - 0.5) * 3 - 1); m.castShadow = true; TRG.add(m); }
  cylBetween([0, 6.1, 0], [-3.8, 6.5, 0], 0.16, 0.08, trunkM, 6, TRG); }
const LB = new THREE.Group(); LB.position.set(0, 3.7, 0); TRG.add(LB); cylBetween([0, 0, 0], [3.6, 0.3, 0], 0.17, 0.08, trunkM, 6, LB);
for (const [a, b] of [[1.6, 0.3], [2.8, -0.25]]) cylBetween([a, a * 0.08, 0], [a + 0.7, a * 0.08 + 0.5, b], 0.05, 0.02, trunkM, 4, LB);
const HB = [TREE.x - 2.6, TREE.y + 6.1 + 0.27];   // where the hero hangs on the high branch
// the log
const LOG = new THREE.Group(); scene.add(LOG); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 2.6, 9), trunkM); m.rotation.z = Math.PI / 2; m.castShadow = true; LOG.add(m); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.3, 9), std(0xc8a070, 0.8)); e.position.x = s * 1.301; e.rotation.y = s * Math.PI / 2; LOG.add(e); } }

// ================= BOARS =================
const furM = std(0xffffff, 0.9, 0, { map: furT, flatShading: true }), snM = std(0x8a6a60, 0.7, 0, { flatShading: true }), tuskM = std(0xf0e8d8, 0.4, 0, { flatShading: true }), hoofM = std(0x141010, 0.6);
function makeBoar(s) { const root = new THREE.Group(); scene.add(root); root.rotation.order = 'YZX'; root.scale.setScalar(s); const body = new THREE.Group(); root.add(body);
  const blob = (par, sx, sy, sz, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
  blob(body, 0.85, 0.46, 0.42, 0, 0, 0, furM); blob(body, 0.45, 0.42, 0.4, 0.5, 0.12, 0, furM);
  for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), furM); c.position.set(0.7 - k * 0.2, 0.5 - Math.abs(k - 2) * 0.03, 0); c.rotation.z = -0.3; body.add(c); }
  const head = new THREE.Group(); head.position.set(0.95, 0.05, 0); body.add(head); blob(head, 0.42, 0.3, 0.28, 0.12, 0, 0, furM);
  const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.2, 8), snM); sn.rotation.z = Math.PI / 2; sn.position.set(0.55, -0.06, 0); head.add(sn);
  for (const z of [-1, 1]) { const tk = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.24, 5), tuskM); tk.position.set(0.46, -0.08, z * 0.11); tk.rotation.set(z * 0.3, 0, -0.5); head.add(tk);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), furM); ear.position.set(-0.05, 0.28, z * 0.15); ear.rotation.x = z * 0.4; head.add(ear);
    blob(head, 0.04, 0.04, 0.03, 0.3, 0.1, z * 0.19, std(0x1a0a08, 0.3, 0, { emissive: 0x400000, emissiveIntensity: 0.6 })); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.3, 4), furM); tail.position.set(-0.85, 0.15, 0); tail.rotation.z = 0.6; body.add(tail);
  const legs = []; for (const [x, z, ph] of [[0.5, 0.2, 0], [0.5, -0.2, Math.PI], [-0.5, 0.2, Math.PI], [-0.5, -0.2, 0]]) { const g = new THREE.Group(); g.position.set(x, -0.25, z); body.add(g); const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.5, 5), furM); lg.position.y = -0.25; g.add(lg); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 5), hoofM); hf.position.y = -0.5; g.add(hf); legs.push({ g, ph }); }
  return { root, body, head, legs, s }; }
const NB = 12; const BR = []; for (let i = 0; i < NB; i++) BR.push(makeBoar(0.95 + R(i + 900) * 0.4));
const FK = [[0, -17], [4.3, -17], [5.0, -11], [8.6, 13], [10.8, 23], [12, 28], [14, 35], [16.5, 45], [19, 57], [20.5, 63], [22.5, 73], [24.5, 86], [26.0, 97], [27, 101]];
const FXs = smoothTable(t => kf(FK, t, 1), 10);
const BOFF = []; for (let i = 0; i < NB; i++) BOFF.push({ d: (i % 4) * 1.6 + Math.floor(i / 4) * 0.7 + R(i) * 0.6, z: ((i % 4) - 1.5) * 1.5 + (R(i + 1) - 0.5) * 0.8 + (i >= 8 ? -0.6 : 0), ph: R(i + 2) * 6, a: i * Math.PI * 2 / NB + R(i + 3) * 0.3, r: 2.4 + (i % 3) * 1.4 + R(i + 4) * 0.6 });
const RAMS = [28.7, 29.6, 30.5, 31.3, 32.1];
function boarXZ(i, t) { const o = BOFF[i]; let x = tb(FXs, t) - o.d, z = o.z + 0.25 * Math.sin(t * 2 + o.ph);
  // avoid the fallen crew
  const u = ease(prog(t, 25.4 + i * 0.07, 27.4 + i * 0.07)); if (u > 0) { const a = o.a + 0.12 * t + 0.25 * Math.sin(t * 0.5 + i); let r = o.r; const k = i % 5; const ram = win(t, RAMS[k] - 0.45, RAMS[k] + 0.1, 0.2); r = lerp(r, 0.95, ram); const rx = TREE.x + r * Math.cos(a), rz = r * Math.sin(a) * 0.8; x = lerp(x, rx, u); z = lerp(z, rz, u); }
  return [x, z]; }
function poseBoar(i, t) { const B = BR[i], o = BOFF[i]; const [x, z] = boarXZ(i, t); const [x1, z1] = boarXZ(i, t + 0.06), [x0, z0] = boarXZ(i, t - 0.06); const vx = (x1 - x0) / 0.12, vz = (z1 - z0) / 0.12; const sp = Math.hypot(vx, vz);
  let ry = Math.atan2(-vz, vx); if (sp < 1.2) { const k = 1 - sp / 1.2; const ry2 = Math.atan2(-(0 - z), TREE.x - x); ry = ry + (ry2 - ry) * k; }
  const g = gY(x); const run = clamp(sp / 4); const ph = t * (6 + 6 * run) * 1.6 + o.ph; const muddy = x > M0 && x < M1 && t < 26;
  B.root.position.set(x, g + (0.73 + 0.06 * Math.abs(Math.sin(ph)) * run) * B.s, z); B.root.rotation.set(0.05 * Math.sin(ph * 0.5) * run, ry, slope(x) * Math.cos(ry) * 0.9 + (muddy ? -0.1 : 0));
  B.legs.forEach(l => l.g.rotation.z = (muddy ? 0.6 : 0.7 * run) * Math.sin(ph + l.ph) + (muddy ? 0.5 : 0));
  B.head.rotation.z = -0.1 + 0.08 * Math.sin(ph) + 0.25 * Math.sin(t * 3 + o.ph) * (1 - run) * 0.5; B.head.rotation.y = 0.2 * Math.sin(t * 1.3 + o.ph) * (1 - run);
  return [x, z]; }

// ---------- timeline ----------
const V = 4.2, X0 = -1 + 1.1 * 3.2;
const walkX = t => -1 + 1.1 * Math.min(t, 3.2);
const runX = (t, off = 0, k = 1) => (t < 5.4 ? X0 + k * V * Math.pow(Math.max(0, t - 5), 2) / 0.8 : X0 + k * V * (t - 5.2)) + off;
const TL = [11.55, 12.0, 19.4];                            // jump on log, ride, log stops
const logX = t => 30 + 36.5 * Math.pow(prog(t, TL[1], TL[2]), 1.15);
const tAtX = x => TL[1] + (TL[2] - TL[1]) * Math.pow((x - 30) / 36.5, 1 / 1.15);
const TR = ROCKX.map(tAtX), TF = tAtX(FX);
const logJ = t => { let y = 0; for (const r of TR) { const u = prog(t, r - 0.32, r + 0.38); if (u > 0 && u < 1) y = Math.max(y, 1.25 * Math.sin(Math.PI * u)); } return y; };
const TM = [19.4, 19.85, 22.8];                            // fly off log, land in mud, end of slide
const mudX = t => lerp(70, 93, Math.pow(prog(t, TM[1], TM[2]), 0.85));
const TT_ = [24.85, 25.25, 25.7, 26.4];                      // jump, grab branch, climb, sit
const SITX = TREE.x + 1.5;
const sag = t => { let s = 0; for (const r of RAMS) s += 0.04 * pulse(t, r, 0.4); s += 0.12 * ease(prog(t, 30.8, 30.95)) + 0.14 * ease(prog(t, 32.0, 32.12)); if (t > 33.2) s += 1.6 * Math.pow(prog(t, 33.2, 33.75), 2); return s; };
const lbY = (x, t) => TREE.y + 3.7 + (x - TREE.x) * (0.3 / 3.6 - Math.tan(sag(t)));
function survivors(t) { return 3 - (t > 8.2) - (t > 11.1); }

const CARVE = t => ({ ...SURF(t), lean: 0.1 + 0.08 * Math.sin(t * 2) });
const COUNT = (t, k) => { const p = HANG(0.15 + 0.05 * Math.sin(t * 2)); p.aL = [0.9 + 0.25 * k, 0.15, 0.1, 0]; p.head = 0.45; return p; };

function story(t) { reset(); fx = [];
  for (let i = 0; i < NB; i++) poseBoar(i, t);
  // log
  { let x, y, a = 0; if (t < TL[1]) { x = 30; y = gY(30) + 0.3; } else if (t < TL[2]) { x = logX(t); y = gY(x) + 0.3 + logJ(t); a = slope(x); } else { const u = prog(t, TL[2], TL[2] + 0.8); x = logX(TL[2]) + 1.6 * easeOut(u); y = gY(x) + 0.3 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.4)); a = slope(x) + 0.6 * Math.sin(Math.PI * u); }
    LOG.position.set(x, y, 0); LOG.rotation.set(0, 0.15 * Math.sin(t * 1.5) * (t > TL[1] && t < TL[2] ? 1 : 0), a); }
  // fence pieces
  FENCE.forEach((f, k) => { const near = Math.abs(f.z) < 2.3; if (!near || t < TF) { f.m.position.copy(f.p0); f.m.rotation.copy(f.r0); return; } const tt = t - TF; const vx = 6 + 3 * R(k), vy = 3 + 3 * R(k + 1), vz = (f.z === 0 ? (R(k + 2) - 0.5) : Math.sign(f.z)) * (2 + 2 * R(k + 3)); const y = Math.max(YS + 0.06, f.p0.y + vy * tt - 9.8 * tt * tt / 2); f.m.position.set(f.p0.x + vx * Math.min(tt, 1.0), y, f.p0.z + vz * Math.min(tt, 1.0)); f.m.rotation.set(f.r0.x + 4 * Math.min(tt, 0.9) * R(k + 4), 0, f.r0.z + 6 * Math.min(tt, 0.9) * R(k + 5) + (y <= YS + 0.07 ? Math.PI / 2 : 0)); });
  // tree shake + branch sag
  { let sh = 0; for (const r of RAMS) sh += pulse(t, r, 0.35); TRG.rotation.z = 0.025 * sh * Math.sin(t * 40); TRG.rotation.x = 0.015 * sh * Math.sin(t * 33); LB.rotation.z = -sag(t); LB.position.y = 3.7 - (t > 33.2 ? 0.5 * 9.8 * Math.pow(Math.max(0, t - 33.35), 2) : 0); LB.position.y = Math.max(LB.position.y, -3.3); LB.position.x = t > 33.2 ? 0.8 * prog(t, 33.2, 33.9) : 0; }
  heroAt(t); crewAt(t);
  // ---- camera ----
  hero.root.updateMatrixWorld(true); hero.pelvis.getWorldPosition(V3); const hx = V3.x, hy = V3.y;
  let cam;
  if (t < 2.4) { const x = walkX(t); cam = { cp: [x + 5, 1.8, 5.5], look: [x - 1, 1.2, 0], fov: 56 }; }
  else if (t < 4.3) { const x = walkX(t); cam = { cp: [x + 2.6, 1.5, 2.2], look: [-6, 1.5, -5], fov: 58 }; }
  else if (t < D1) cam = { cp: [-2, 1.4, 5], look: [-11, 1.2, -1], fov: 62 };
  else if (t < 7.4) cam = { cp: [hx + 4.5, hy + 2.0, 6], look: [hx - 1.5, hy + 0.2, 0], fov: 58 };
  else if (t < 9.8) { A.pelvis.getWorldPosition(V4); cam = { cp: [V4.x + 2, V4.y + 2.2, V4.z + 7], look: [V4.x - 0.5, V4.y + 0.2, V4.z], fov: 58 }; }
  else if (t < TL[0]) { B.pelvis.getWorldPosition(V4); cam = { cp: [V4.x + 2.5, V4.y + 2.2, V4.z + 6.5], look: [V4.x - 1, V4.y + 0.2, V4.z], fov: 58 }; }
  else if (t < TL[2]) cam = { cp: [hx - 1.5, hy + 2.4, 8], look: [hx + 1.5, hy + 0.6, 0], fov: 60 };
  else if (t < TM[2]) cam = { cp: [hx + 3, hy + 2.6, 6.5], look: [hx - 1, hy + 0.9, 0], fov: 60 };
  else if (t < TT_[0]) cam = { cp: [hx - 4.5, hy + 1.6, 4], look: [hx + 2.5, hy + 1.6, -1], fov: 58 };
  else if (t < 26.4) cam = { cp: [105, YV + 2.2, 7.5], look: [105, YV + 3.0, 0], fov: 60 };
  else if (t < 28.6) cam = { cp: [104, YV + 7, 14], look: [104.5, YV + 3.2, 0], fov: 60 };
  else if (t < 30.8) cam = { cp: [107.5, YV + 0.7, 3.8], look: [105, YV + 3.5, -0.3], fov: 60 };
  else if (t < 32.78) cam = { cp: [hx + 0.5, hy + 0.9, 3.8], look: [hx + 0.3, hy + 0.5, 0], fov: 58 };
  else if (t < 34.4) cam = { cp: [104, YV + 4.6, 9], look: [103.8, YV + 5.0, 0], fov: 60 };
  else if (t < 37.0) cam = { cp: [HB[0] + 3, YV + 2.5, 7.5], look: [HB[0] + 1.5, YV + 4.4, 0], fov: 64 };
  else { const u = ease(prog(t, 37, 40)); cam = { cp: [lerp(97.5, 99, u), YV + 1.6, lerp(10, 8.5, u)], look: [103, YV + 4.6, 0], fov: 58 }; }
  sun.target.position.set(...cam.look); sun.position.set(cam.look[0] + 25, cam.look[1] + 30, cam.look[2] + 18);
  return cam; }

function heroAt(t) { const z0 = 0;
  if (t < 3.2) { const x = walkX(t); runAt(hero, x, z0, walkPose(x * Math.PI / 0.62)); return; }
  if (t < D1) { const x = walkX(t); const turn = ease(prog(t, 3.5, 3.9)); runAt(hero, x, z0, t > 4.4 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.4, 4.55)) : breathe(LOOKBACK, t), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TL[0]) { const x = runX(t); const turn = 1 - ease(prog(t, 5.0, 5.25)); runAt(hero, x, z0, runPose(x * Math.PI / 1.0, clamp((t - 5) * 3)), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); return; }
  if (t < TL[1]) { const u = prog(t, TL[0], TL[1]); const x0 = runX(TL[0]); runAt(hero, lerp(x0, 30, u), 0, mixPose(JUMP, CARVE(t), u), [1, 0, 0], arcY(u, 0, 1, gY(x0), gY(30) + 0.6, 0.8)); return; }
  if (t < TL[2]) { const x = LOG.position.x; let p = CARVE(t); for (const r of TR) p = mixPose(p, CROUCHJ, win(t, r - 0.4, r + 0.45, 0.15) * 0.7); if (t > TF - 0.3) p = mixPose(p, { ...CROUCHJ, aL: [1.3, 0.8, 1.9, 0], aR: [1.3, 0.8, 1.9, 0] }, win(t, TF - 0.3, TF + 0.3, 0.1)); runAt(hero, x, 0, p, [0.25, 0, 1], LOG.position.y + 0.28); return; }
  if (t < TM[1]) { const u = prog(t, TL[2], TM[1]); const x0 = logX(TL[2]); runAt(hero, lerp(x0, 70, u), 0, mixPose(FLY(0.6), SLIDE, u), [1, 0, 0], arcY(u, 0, 1, gY(x0) + 0.6, gY(70), 1.2)); return; }
  if (t < TM[2]) { const x = mudX(t); runAt(hero, x, 0.2 * Math.sin(t * 2), { ...SLIDE, aL: [-0.3 + 0.3 * Math.sin(t * 7), 0.9, 0.3, 0] }, [Math.cos(slope(x)), Math.sin(slope(x)), 0], gY(x) + 0.05); return; }
  if (t < TT_[0]) { const u = prog(t, TM[2], TT_[0]); const x = lerp(93, 104.4, u); runAt(hero, x, 0, t < TM[2] + 0.2 ? mixPose(SLIDE, runPose(1), prog(t, TM[2], TM[2] + 0.2)) : runPose(x * Math.PI / 1.05), [1, 0, 0]); return; }
  const hb = x => [x, lbY(x, t) - 0.05, 0];
  if (t < TT_[1]) { const u = prog(t, TT_[0], TT_[1]); const h = hb(SITX + 0.5); handsAt(hero, [lerp(104.8, h[0], u), lerp(YV + 2.2, h[1], u) + 0.5 * Math.sin(Math.PI * u), 0], mixPose(JUMP, HANG(0.3), u), [0.1, 1]); return; }
  if (t < TT_[2]) { const h = hb(SITX + 0.5); handsAt(hero, h, HANG(0.4 + 0.3 * Math.sin(t * 6)), [0.1 * Math.sin(t * 5), 1]); return; }
  if (t < TT_[3]) { const u = prog(t, TT_[2], TT_[3]); const by = lbY(SITX, t); pelAt(hero, [SITX, lerp(by - 1.2, by + 0.25, ease(u)), 0], mixPose(CLIMB(u), SITP, prog(u, 0.6, 1)), [1, 0, 0]); return; }
  if (t < 32.4) { const by = lbY(SITX, t); let sh = 0; for (const r of RAMS) sh = Math.max(sh, win(t, r - 0.05, r + 0.35, 0.1)); const look = mixPose(SITP, { ...SITP, head: 0.6, lean: 0.3 }, 0.6 + 0.4 * Math.sin(t * 0.8)); pelAt(hero, [SITX + 0.04 * sh * Math.sin(t * 40), by + 0.25, 0], mixPose(look, { ...SITP, lean: -0.2, aL: [0.4, 0.6, 1.8, 0], aR: [0.4, 0.6, 1.8, 0] }, Math.max(sh, win(t, 30.8, 31.6, 0.15))), [1, 0, 0]); return; }
  if (t < D2) { const by = lbY(SITX, t); runAt(hero, SITX - 0.2, 0, mixPose(SITP, CROUCHJ, prog(t, 32.4, 32.7)), [-1, 0, 0], by + 0.1); return; }
  if (t < 33.45) { const u = prog(t, D2, 33.45); const by = lbY(SITX, D2); handsAt(hero, [lerp(SITX - 0.2, HB[0], u), lerp(by + 2.2, HB[1], u) + 0.4 * Math.sin(Math.PI * u), 0], mixPose(JUMP, HANG(0.4), u), [-0.2 * (1 - u), 1]); return; }
  if (t < 35.0) { handsAt(hero, [HB[0], HB[1], 0], HANG(0.5 * Math.exp(-(t - 33.45) * 1.5) * Math.sin((t - 33.45) * 6)), [0.12 * Math.exp(-(t - 33.45)) * Math.sin(t * 5), 1]); return; }
  let k = 0; for (let n = 0; n < 12; n++) k = Math.max(k, win(t, 35.4 + n * 0.22, 35.55 + n * 0.22, 0.05));
  handsAt(hero, [HB[0], HB[1], 0], t < 38.4 ? COUNT(t, k) : mixPose(COUNT(t, 0), HANG(0.1), prog(t, 38.4, 38.8)), [0.03 * Math.sin(t * 1.5), 1]);
}

function crewAt(t) {
  const OFF = { A: [-1.1, -1.0], B: [-0.6, 1.0] };
  for (const [c, key] of [[A, 'A'], [B, 'B']]) { const [ox, oz] = OFF[key];
    if (t > 13) continue;
    if (t < 3.2) { const x = walkX(t) + ox; runAt(c, x, oz, walkPose(x * Math.PI / 0.62 + 1 + (key === 'B' ? 1 : 0))); continue; }
    if (t < D1) { const x = walkX(t) + ox; const turn = ease(prog(t, 3.4 + 0.08 * ox, 3.8 + 0.08 * ox)); runAt(c, x, oz, t > 4.4 ? mixPose(LOOKBACK, SHOCK, prog(t, 4.4, 4.6)) : breathe(LOOKBACK, t + ox), [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)]); continue; }
    const turn = 1 - ease(prog(t, 5.0, 5.3)); const f0 = [Math.cos(Math.PI * turn), 0, 0.3 * Math.sin(Math.PI * turn)];
    if (key === 'A') { const z = lerp(oz, -3.6, prog(t, 5, 7.6));
      if (t < 7.7) { const x = runX(t, ox - 0.2, 0.97); runAt(c, x, z, runPose(x * Math.PI / 1.0 + 0.7), f0); continue; }
      const x0 = runX(7.7, ox - 0.2, 0.97);
      if (t < 8.3) { const u = prog(t, 7.7, 8.3); const x = x0 + 2.4 * easeOut(u); pelAt(c, [x, gY(x) + lerp(0.95, 0.3, u) + 0.4 * Math.sin(Math.PI * u), z], mixPose(runPose(2), PRONE, u), [Math.cos(u * 6), -Math.sin(u * 6), 0], [Math.sin(u * 6), Math.cos(u * 6), 0]); continue; }
      if (t < 8.8) { const x = x0 + 2.4; pelAt(c, [x, gY(x) + 0.3, z], PRONE, [0, -1, 0], [1, 0, 0]); continue; }
      { const x = x0 + 2.4; runAt(c, x, z - 0.3, COWER(t), [-1, 0, 0.3]); c.grey = prog(t, 8.2, 8.6); if (t > 8.7 && t < 10.6) c.tag = c.tagTxt; continue; } }
    if (key === 'B') { const z = lerp(oz, 1.8, prog(t, 5, 7));
      if (t < 10.75) { const x = runX(t, ox + 0.3, 0.97 - 0.12 * prog(t, 8.5, 10.7)); runAt(c, x, z, runPose(x * Math.PI / 1.0 + 2.2), f0); continue; }
      const x0 = runX(10.75, ox + 0.3, 0.85);
      if (t < 11.15) { const u = prog(t, 10.75, 11.15); const x = x0 + 1.2 * u, zz = lerp(z, 4.6, u); pelAt(c, [x, gY(x) + lerp(1.0, 0.3, u) + 0.4 * Math.sin(Math.PI * u), zz], mixPose(JUMP, PRONE, u), [lerp(1, 0, u), -u, 0.5], [u, 1 - u, 0]); continue; }
      { const x = x0 + 1.2; runAt(c, x, 4.6, COWER(t), [-0.3, 0, -1]); c.grey = prog(t, 11.1, 11.5); if (t > 11.4 && t < 12.2) c.tag = c.tagTxt; continue; } }
  }
}

// ---------- lights ----------
scene.background = skyT; scene.fog = new THREE.FogExp2(0xd8e4ec, 0.006);
const hemi = new THREE.HemisphereLight(0xe0f0ff, 0x4a5a30, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0006; scene.add(sun, sun.target);
renderer.toneMappingExposure = 1.0;

// ---------- characters ----------
const [A, B] = makeCrew([{ acc: 'hat', tag: 'SLIPPED', bulk: 0.1 }, { acc: 'glasses', tag: 'TOO SLOW', bulk: 0.06 }]);

const bIcon = col => { octx.beginPath(); octx.ellipse(-2, 0, 13, 7, 0, 0, 7); octx.fill(); octx.beginPath(); octx.ellipse(12, 1, 6, 5, 0, 0, 7); octx.fill(); octx.lineWidth = 3; for (const x of [-9, 5]) { octx.beginPath(); octx.moveTo(x, 4); octx.lineTo(x, 11); octx.stroke(); } };

window.renderFrame = function (t) {
  frameBegin(t);
  const cam = story(t);
  fx.push(['motes', '#fff0d0', '#ffffff', 30, -10]);
  let shk = 0.05 * pulse(t, D1, 0.3) + 0.16 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 4.4, 0.25) + 0.08 * pulse(t, TF, 0.3) + 0.05 * pulse(t, TM[1], 0.2) + RAMS.reduce((s, r) => s + 0.06 * pulse(t, r, 0.25), 0) + 0.06 * pulse(t, 33.2, 0.3) + 0.03 * clamp((t - 5) / 2) * (t < 26 ? 1 : 0);
  if (t > 4.3 && t < 6) fx.push(['debris', -12, 1.5, 0, 4.4, 30, 0.7, ['#2e5a2a', '#3a6a30', '#5a4030']]);
  for (let i = 0; i < NB; i += 3) { const [x, z] = boarXZ(i, t); if (t > 5 && t < 25.6) fx.push(['dust', x - 0.8, gY(x), z, Math.floor(t * 3) / 3, 0.5, x > M0 && x < M1 ? '90,60,40' : '170,150,120']); }
  if (t > 7.7 && t < 9.4) fx.push(['dust', runX(7.7, -1.3, 0.97) + 1.2, gY(runX(7.7, -1.3, 0.97) + 1.2), -3.6, 7.8, 0.7, '170,150,120']);
  if (t > TL[1] && t < TL[2]) fx.push(['dust', LOG.position.x - 1.3, LOG.position.y - 0.3, 0, Math.floor(t * 4) / 4, 0.4, '170,150,120']);
  for (const r of TR) if (t > r + 0.3 && t < r + 1.6) fx.push(['dust', LOG.position.x, gY(LOG.position.x), 0, r + 0.38, 0.5, '170,150,120']);
  if (t > TF - 0.05 && t < TF + 1.8) fx.push(['debris', FX, YS + 0.8, 0, TF, 34, 0.8, ['#8a6a48', '#c8a070', '#5a4030']]);
  if (t > TM[1] - 0.05 && t < TM[2] + 0.6) { hero.pelvis.getWorldPosition(V4); fx.push(['debris', V4.x + 0.3, V4.y - 0.2, 0, Math.floor(t * 5) / 5, 8, 0.4, ['#4a2a18', '#6a4228', '#2a180c']]); }
  if (t > TM[1] && t < TM[1] + 1.4) fx.push(['debris', 70, gY(70) + 0.1, 0, TM[1], 30, 0.8, ['#4a2a18', '#6a4228', '#2a180c']]);
  if (t > 33.2 && t < 35) fx.push(['debris', TREE.x + 1.2, TREE.y + 3.6, 0, 33.2, 22, 0.6, ['#5a4030', '#3a6a30', '#8a6a48']]);
  if (t > 33.75 && t < 35.4) fx.push(['dust', TREE.x + 2, YV, 0, 33.8, 0.9, '170,150,120']);
  for (const r of RAMS) if (t > r - 0.05 && t < r + 1.2) fx.push(['debris', TREE.x, TREE.y + 9, 0, r, 10, 0.5, ['#2e5a2a', '#3a6a30']]);
  render3D(cam, shk, 0.35);
  if ((t > D1 && t < 7.4) || (t > TL[1] && t < TL[2]) || (t > TM[1] && t < TM[2])) fx.push(['speed', 0.45]);
  drawFx(t); drawChars(t);
  vignette(0.45); lowPoint(t, 26.4, 32.78);
  if (!CLEAN) { topShade(); const hy = TT ? 230 : 160, cy = hy + 190;
    survivorsPill(t, hy, survivors(t), [8.2, 11.1], '1 ESCAPED', 33.45, D2);
    { hero.pelvis.getWorldPosition(V3); let d = 99; for (let i = 0; i < NB; i++) d = Math.min(d, BR[i].root.position.distanceTo(V3)); meter(t, hy + 92, prog(t, D1 - 0.1, D1 + 0.1) * (1 - prog(t, 32.78, 33)), clamp(d - 1.5, 0, 40), 20, 'BOARS', bIcon); }
    cap('3 CLIMBED THE MOUNTAIN.', win(t, 0.3, 2.35), cy + 40); cap('THE BUSHES SHOOK.', win(t, 2.45, 4.4), cy + 40);
    cap('RUN.', win(t, 5.05, 6.8), cy + 50, RED, 96);
    cap('ONE SLIPPED.', win(t, 7.9, 9.7), cy + 50); cap('ONE TRIED TO OUTRUN THEM.', win(t, 10.0, 11.6), cy + 50);
    cap('A LOG.', win(t, 11.7, 13.4), cy + 50, RED, 64); cap('RIDE IT.', win(t, 13.6, 16.8), cy + 50); cap('THE FENCE.', win(t, 17.6, 19.3), cy + 50, RED, 60);
    cap('THE MUD.', win(t, 19.8, 22.6), cy + 50); cap('THE TREE.', win(t, 23.0, 25.6), cy + 50, RED, 60);
    cap('THEY WAITED.', win(t, 26.6, 28.4), cy + 50, '#fff', 56); cap('THEY RAMMED IT.', win(t, 28.6, 30.6), cy + 50); cap('THE BRANCH CRACKED.', win(t, 30.8, 32.75), cy + 50, RED, 58);
    cap('12 BOARS BELOW.', win(t, 37.4, 39.5), cy + 50, '#fff', 50); cap('1 MAN ABOVE.', win(t, 38.0, 39.5), cy + 120, RED, 64); }
  frameEnd(t, 0.35 * pulse(t, D1, 0.25) + 0.9 * pulse(t, D2, 0.35) + 0.3 * pulse(t, TF, 0.25));
};
