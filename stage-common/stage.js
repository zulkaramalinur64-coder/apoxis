// ================= shared stage for the minimal "X vs Y" series: dark curtain stage, two lanes, two stickmen with concept labels =================
renderer.toneMappingExposure = 1.15; camera.far = 200; camera.updateProjectionMatrix();
const LX = 0.98, CS = 1.3, WX = -LX, RX = LX;   // WRONG mindset lane (left), RIGHT mindset lane (right)
scene.background = new THREE.Color(0x030304); scene.fog = new THREE.FogExp2(0x030304, 0.04);
hero.root.visible = false;
const curtT = canvasTex(1024, 512, (g, w, h) => { for (let x = 0; x < w; x++) { const f = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 34 + Math.sin(x / w * 9) * 1.6); const f2 = 0.5 + 0.5 * Math.sin(x / w * Math.PI * 71 + 1.3); const v = 9 + 15 * f ** 1.6 + 4 * f2; g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(x, 0, 1, h); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const curtain = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), std(0xffffff, 0.95, 0, { map: curtT })); curtain.position.set(0, 6.5, -4.2); curtain.receiveShadow = true; scene.add(curtain);
const stageFloorT = TX(512, 512, (g, w, h) => { g.fillStyle = '#16161a'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, 0.12); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } }, [10, 10]);
const stageFloor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), std(0xffffff, 0.8, 0.0, { map: stageFloorT })); stageFloor.rotation.x = -Math.PI / 2; stageFloor.receiveShadow = true; scene.add(stageFloor);
const poolT = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const coneT = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,.8)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const POOLS = {}, CONES = {}, SPOTS = {};
// lanes: [[key, x, color]]; a lane is a spot from above + floor pool + faint cone
function lanePools(defs, y0 = 0) { for (const [k, x, c] of defs) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9), new THREE.MeshBasicMaterial({ map: poolT, color: c, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y0 + 0.003, 0.1); scene.add(m); POOLS[k] = m;
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.15, 7, 32, 1, true), new THREE.MeshBasicMaterial({ color: c, map: coneT, alphaMap: coneT, transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); cn.position.set(x, y0 + 3.5, 0); scene.add(cn); CONES[k] = cn;
  const s = new THREE.SpotLight(c, 110, 24, 0.42, 0.75, 1.3); s.position.set(x, y0 + 6.5, 1.0); s.target.position.set(x, y0, 0); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0004; scene.add(s, s.target); SPOTS[k] = s; } }
const hemi = new THREE.HemisphereLight(0x9098b8, 0x0a0808, 0.32); scene.add(hemi);
const fillL = new THREE.DirectionalLight(0xc8d4ff, 0.35); fillL.position.set(0, 3, 8); scene.add(fillL);
// ---------- two stickmen ----------
const WR = makeChar(false), RT = makeChar(false); ALL = [WR, RT];
for (const c of ALL) { c.root.scale.setScalar(CS); c.sz = CS; setBulk(c, 0.12); c.armDepth = false; }
WR.glowCol = 'rgba(255,140,40,0.55)'; WR.glowK = 0.35; RT.glowCol = 'rgba(80,225,235,0.55)'; RT.glowK = 0.35; RT.band = '#3fd8de';
const nrm3 = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const STANDB = { lean: 0.02, head: 0, py: 0, L: [0, 0, 0.16], R: [0, 0, 0.16], aL: [0.05, 0.25, 0.15, 0], aR: [0.05, 0.25, 0.15, 0] };
const strain = (p, a, t, f = 31) => ({ ...p, lean: (p.lean || 0) + 0.03 * a * Math.sin(t * f), head: (p.head || 0) + 0.05 * a * Math.sin(t * f * 0.7), aL: [p.aL[0] + 0.05 * a * Math.sin(t * f * 1.3), p.aL[1] + 0.07 * a * Math.sin(t * f), p.aL[2], p.aL[3]], aR: [p.aR[0] - 0.05 * a * Math.sin(t * f * 1.1 + 1), p.aR[1] + 0.07 * a * Math.sin(t * f + 2), p.aR[2], p.aR[3]] });
const PZ = (p, t) => typeof p === 'function' ? p(t) : p;
function keyed(K, t) { if (t <= K[0][0]) return PZ(K[0][1], t); for (let i = 0; i < K.length - 1; i++) if (t < K[i + 1][0]) { const u = prog(t, K[i][0], K[i + 1][0]); return mixPose(PZ(K[i][1], t), PZ(K[i + 1][1], t), ease(u)); } return PZ(K[K.length - 1][1], t); }
function putChar(c, pose, pos, fwd) { show(c); applyPose(c, pose); orient(c, fwd); c.root.position.set(...pos); c.root.updateMatrixWorld(true); }
// 2-bone damped-least-squares arm IK (hand -> world target)
function armIK(c, s, target) { const A = c.arms[s]; const a2 = A.el.rotation.z; let q = [A.sho.rotation.z, -A.sho.rotation.x * A.s, Math.max(0.05, -A.el.rotation.x * A.s)];
  const at = v => { A.sho.rotation.set(-v[1] * A.s, 0, v[0], 'XYZ'); A.el.rotation.set(-v[2] * A.s, 0, a2, 'XYZ'); A.sho.updateMatrixWorld(true); return A.hand.getWorldPosition(new THREE.Vector3()); };
  for (let it = 0; it < 14; it++) { const h = at(q); const e = target.clone().sub(h); if (e.length() < 0.002) break; const J = [];
    for (let k = 0; k < 3; k++) { const v = q.slice(); v[k] += 1e-3; J.push(at(v).sub(h).multiplyScalar(1000)); }
    const M = new THREE.Matrix3().set(J[0].x, J[1].x, J[2].x, J[0].y, J[1].y, J[2].y, J[0].z, J[1].z, J[2].z); const MT = M.clone().transpose(); const JJ = M.clone().multiply(MT); const lam = 0.004; JJ.elements[0] += lam; JJ.elements[4] += lam; JJ.elements[8] += lam;
    const x = e.clone().applyMatrix3(JJ.invert()); const d = x.applyMatrix3(MT); q = [clamp(q[0] + d.x, -0.6, 1.9), clamp(q[1] + d.y, -0.1, 3.05), clamp(q[2] + d.z, 0.02, 2.7)]; }
  at(q); }
const handW = (c, s) => c.arms[s].hand.getWorldPosition(new THREE.Vector3());
// ---------- accessories: teal headband (right mindset), shades, per-scene hook ----------
const KXS = window.EXTRA;
window.EXTRA = (c, P, r, k, ol) => { const t = T_, H0 = P.head;
  if (c.band) { const g = c.grey > 0.5; const bc = g ? '#7a7d84' : c.band; octx.save(); octx.beginPath(); octx.arc(H0.x, H0.y, r + ol * 0.3, 0, 7); octx.clip(); octx.fillStyle = bc; octx.fillRect(H0.x - r * 1.5, H0.y - r * 0.62, r * 3, r * 0.34); octx.strokeStyle = DARK; octx.lineWidth = ol * 0.7; octx.strokeRect(H0.x - r * 1.5, H0.y - r * 0.62, r * 3, r * 0.34); octx.restore();
    octx.save(); octx.fillStyle = bc; octx.strokeStyle = DARK; octx.lineWidth = ol * 0.6; const ph = Math.sin(t * 6); octx.beginPath(); octx.moveTo(H0.x + r * 0.85, H0.y - r * 0.5); octx.quadraticCurveTo(H0.x + r * 1.35, H0.y - r * (0.5 + 0.15 * ph), H0.x + r * 1.7, H0.y - r * (0.15 + 0.2 * ph)); octx.lineTo(H0.x + r * 1.5, H0.y - r * (0.0 + 0.2 * ph)); octx.quadraticCurveTo(H0.x + r * 1.2, H0.y - r * 0.3, H0.x + r * 0.85, H0.y - r * 0.3); octx.closePath(); octx.fill(); octx.stroke(); octx.restore(); }
  if (c.shades) { const g = c.grey > 0.5; octx.save(); octx.fillStyle = g ? '#2a2a2e' : '#0b0b0e'; const ey = H0.y - r * 0.08; octx.beginPath(); octx.roundRect(H0.x - r * 0.78, ey - r * 0.18, r * 0.68, r * 0.36, r * 0.14); octx.roundRect(H0.x + r * 0.1, ey - r * 0.18, r * 0.68, r * 0.36, r * 0.14); octx.fill(); octx.fillRect(H0.x - r * 0.15, ey - r * 0.1, r * 0.3, r * 0.08); octx.restore(); }
  if (c.extra) c.extra(P, r, k, ol, t);
  KXS(c, P, r, k, ol); };
// ---------- UI: concept word + counter, gold rays ----------
function conceptTag(x, yW, word, sub, col, subCol, pop = 0, size = 62, zW = 0) { const q = scrW(x, yW, zW); const s = 1 + 0.12 * pop;
  octx.save(); octx.translate(q.x, q.y); octx.scale(s, s); octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.font = `900 ${size}px ${FONT}`; octx.letterSpacing = '6px'; octx.shadowColor = col; octx.shadowBlur = 22; octx.fillStyle = col; octx.fillText(word, 0, 0);
  if (sub) { octx.shadowBlur = 10; octx.font = `800 34px ${FONT}`; octx.letterSpacing = '4px'; octx.fillStyle = subCol; octx.fillText(`—  ${sub}  —`, 0, size); } octx.restore(); }
function goldRays(x, y, z, a, t, R = 3.6, rgb = '255,190,70') { if (a <= 0) return; const q = scrW(x, y, z); if (q.z > 1) return; const k = kAt(q); octx.save(); octx.globalCompositeOperation = 'lighter'; octx.translate(q.x, q.y);
  const R0 = R * k; const gr = octx.createRadialGradient(0, 0, 0, 0, 0, R0); gr.addColorStop(0, `rgba(${rgb},${0.28 * a})`); gr.addColorStop(1, `rgba(${rgb},0)`); octx.fillStyle = gr; octx.fillRect(-R0, -R0, R0 * 2, R0 * 2);
  octx.rotate(t * 0.12); for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2; octx.fillStyle = `rgba(${rgb},${0.06 * a})`; octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(Math.cos(an - 0.07) * R0 * 1.4, Math.sin(an - 0.07) * R0 * 1.4); octx.lineTo(Math.cos(an + 0.07) * R0 * 1.4, Math.sin(an + 0.07) * R0 * 1.4); octx.closePath(); octx.fill(); } octx.restore(); }
const WCOL = '#ff9a2e', WSUB = '#ffc070', RCOL = '#4fe3ea', RSUB = '#bff6f8', GREYC = '#7a7d84', GOLDC = '#ffd36a', GOLDS = '#ffe29a';
const fmtK = v => v >= 1000 ? v.toLocaleString('en-US') : String(v);
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
