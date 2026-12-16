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
