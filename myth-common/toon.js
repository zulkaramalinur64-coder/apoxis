// ================= 2D TOON CREATURES: flat colour + thick dark outline, drawn over the 3D world (house stickman style) =================
const TOL = '#0a0c10';
const WPo = o => o.getWorldPosition(new THREE.Vector3());
const SP = v => scrW(v.x, v.y, v.z);
const PS = v => { const q = SP(v); return [q.x, q.y]; };
function hideMeshes(o) { o.traverse(m => { if (m.isMesh) m.visible = false; }); }
let TS = [];
const tbegin = () => { TS = []; };
// tapered polyline -> outlined polygon. pts: screen [[x,y]], w: px number | array | fn(u)
function tcapPts(sp, w) { const n = sp.length; const W_ = i => typeof w === 'number' ? w : Array.isArray(w) ? w[i] : w(i / (n - 1)); const L = [], Rr = [];
  for (let i = 0; i < n; i++) { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const ln = Math.hypot(dx, dy) || 1; dx /= ln; dy /= ln; const ww = W_(i) / 2; L.push([sp[i][0] - dy * ww, sp[i][1] + dx * ww]); Rr.push([sp[i][0] + dy * ww, sp[i][1] - dx * ww]); }
  const e = sp[n - 1], st = sp[0], we = W_(n - 1) / 2, ws = W_(0) / 2, out = [...L]; const a1 = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]);
  for (let i = 1; i < 8; i++) { const an = a1 - Math.PI * i / 8; out.push([e[0] + Math.cos(an) * we, e[1] + Math.sin(an) * we]); } out.push(...Rr.reverse());
  const a2 = Math.atan2(Rr[n - 1][1] - st[1], Rr[n - 1][0] - st[0]); for (let i = 1; i < 8; i++) { const an = a2 - Math.PI * i / 8; out.push([st[0] + Math.cos(an) * ws, st[1] + Math.sin(an) * ws]); } return out; }
const tcap = (sp, w, col, o = {}) => (TS.push({ p: tcapPts(sp, w), col, ...o }), TS[TS.length - 1]);
const tpoly = (pts, col, o = {}) => (TS.push({ p: pts, col, ...o }), TS[TS.length - 1]);
const tell = (x, y, rx, ry, rot, col, o = {}) => (TS.push({ e: [x, y, rx, ry, rot], col, ...o }), TS[TS.length - 1]);
const tdo = fn => TS.push({ fn });  // custom draw call (details), in order
function tpath(s) { octx.beginPath(); if (s.e) octx.ellipse(s.e[0], s.e[1], Math.max(0.1, s.e[2]), Math.max(0.1, s.e[3]), s.e[4], 0, 7); else { octx.moveTo(s.p[0][0], s.p[0][1]); for (let i = 1; i < s.p.length; i++) octx.lineTo(s.p[i][0], s.p[i][1]); octx.closePath(); } }
function tend(ol, glow, alpha = 1) { octx.save(); octx.globalAlpha *= alpha; octx.lineJoin = 'round'; octx.lineCap = 'round';
  if (glow) { octx.shadowColor = glow; octx.shadowBlur = ol * 6; } octx.fillStyle = TOL; octx.strokeStyle = TOL; octx.lineWidth = ol * 2;
  for (const s of TS) if (!s.fn && !s.no) { tpath(s); octx.fill(); octx.stroke(); } octx.shadowBlur = 0;
  for (const s of TS) { if (s.fn) { octx.save(); s.fn(); octx.restore(); continue; } tpath(s); if (!s.no) { octx.strokeStyle = TOL; octx.lineWidth = ol * (s.olk || 1.6); octx.stroke(); } if (s.glow) { octx.shadowColor = s.glow; octx.shadowBlur = ol * 5; } octx.fillStyle = s.col; octx.fill(); octx.shadowBlur = 0; }
  octx.restore(); TS = []; }
// draw a humanoid-skeleton giant (makeGiant / makeChar) as a 2D toon. o: colours/widths (metres, unscaled) + callbacks back/mid/head/front
function toonGiant(ch, o) { ch.root.updateMatrixWorld(true); const s = ch.root.scale.x; const pel = WPo(ch.pelvis), nk = WPo(ch.neck); const qp = SP(pel); if (qp.z > 1) return; const k = kAt(qp); const m = w => w * s * k;
  const f = new THREE.Vector3(1, 0, 0).transformDirection(ch.root.matrixWorld); const q2 = SP(pel.clone().add(f)); const fs = clamp((q2.x - qp.x) / Math.max(1, k), -1, 1);
  const sides = ['L', 'R'].map(sd => ({ sd, d: WPo(ch.legs[sd].hip).distanceTo(camera.position) + WPo(ch.arms[sd].sho).distanceTo(camera.position) })).sort((a, b) => b.d - a.d).map(a => a.sd);
  const C = { ch, s, k, m, fs, f, pel, nk, sides, ol: Math.max(3, (o.olW || 0.022) * k * s / 2.5 * 2.5) };
  const ol = Math.max(2.5, 0.05 * k * Math.min(s, 3) / 2.2);  C.ol = ol;
  const legC = o.legCol || o.col, armC = o.armCol || o.col;
  const drawLeg = sd => { if (o.legs === false) return; const L = ch.legs[sd]; const h = WPo(L.hip), kn = WPo(L.knee), ft = WPo(L.foot); const toe = ft.clone().add(f.clone().multiplyScalar((o.footL || 0.12) * s)); toe.y = Math.max(toe.y, ft.y - 0.02);
    tcap([h, kn, ft].map(PS), [m(o.legW || 0.12), m((o.legW || 0.12) * 0.85), m((o.legW || 0.12) * 0.65)], sd === sides[0] ? (o.legCol2 || shade(legC)) : legC); if (o.feet !== false) tcap([ft, toe].map(PS), m((o.legW || 0.12) * 0.7), o.footCol || (sd === sides[0] ? shade(legC) : legC)); };
  const drawArm = sd => { if (o.arms === false) return; const A = ch.arms[sd]; const a = WPo(A.sho), e = WPo(A.el), hd = WPo(A.hand); const aw = o.armW || 0.09;
    tcap([a, e, hd].map(PS), [m(aw), m(aw * 0.85), m(aw * 0.7)], sd === sides[0] ? (o.armCol2 || shade(armC)) : armC); const hp = PS(hd); tell(hp[0], hp[1], m(aw * 0.62), m(aw * 0.62), 0, o.handCol || (sd === sides[0] ? shade(armC) : armC)); if (o.hand) o.hand(C, sd, hd, sd === sides[0]); };
  if (o.shadow !== false) { const g = SP(new THREE.Vector3(pel.x, 0.02, pel.z)); tdo(() => { octx.globalAlpha *= 0.3; octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(g.x, g.y, m(o.shadowR || 0.35), m((o.shadowR || 0.35) * 0.12), 0, 0, 7); octx.fill(); }); }
  if (o.back) o.back(C); drawLeg(sides[0]); drawArm(sides[0]); if (o.behind) o.behind(C);
  const mid = pel.clone().lerp(nk, 0.6); const top = nk.clone(); const tw = [m(o.hipW || 0.2), m(o.chestW || 0.26), m(o.neckW || 0.15)];
  C.torso = tcap([pel, mid, top].map(PS), tw, o.bodyCol || o.col); if (o.mid) o.mid(C);
  drawLeg(sides[1]); const H = WPo(ch.headG); C.H = PS(H); C.Hw = H; C.r = m(o.headR || 0.15); if (o.head) o.head(C); drawArm(sides[1]); if (o.front) o.front(C);
  return C; }
function shade(col, k = 0.78) { const c = new THREE.Color(col); c.multiplyScalar(k); return '#' + c.getHexString(); }
function greyed(col, g) { if (!g) return col; const c = new THREE.Color(col), gr = new THREE.Color('#8e8a82'); return '#' + c.lerp(gr, g).getHexString(); }
// a chain of world points (makeChain) -> tapered toon capsule, widths from mesh scale (radius) in perspective
function chainPts(ch) { return ch.L.map(mm => mm.position.clone()); }
function toonChain(pts, radFn, col, o = {}) { const sp = pts.map(PS); const w = pts.map((p, i) => 2 * radFn(i / (pts.length - 1)) * kAt(SP(p))); return tcap(sp, w, col, o); }
// generic cartoon face on a round head: eyes shifted toward the facing side, angry brows, mouth (+fangs)
function toonFace(C, o = {}) { const { H, r, fs } = C; const g = o.grey || 0; const sh = fs * (o.shift ?? 0.32), sep = (o.sep ?? 0.34) * (1 - 0.35 * Math.abs(fs)), ey = (o.ey ?? -0.08);
  tdo(() => { octx.lineCap = 'round'; const eyes = [-1, 1].map(s2 => [sh + s2 * sep, ey]);
    for (const [ex, yy] of eyes) { const x = H[0] + ex * r, y = H[1] + yy * r, er = r * (o.eyeR || 0.17);
      octx.fillStyle = g > 0.5 ? '#d8d4cc' : (o.eye || '#fff'); octx.shadowColor = o.glow || 'rgba(0,0,0,0)'; octx.shadowBlur = g > 0.5 ? 0 : (o.glowK || 0) * r; octx.beginPath(); octx.ellipse(x, y, er, er * (o.eyeH || 0.85), 0, 0, 7); octx.fill(); octx.shadowBlur = 0;
      octx.strokeStyle = TOL; octx.lineWidth = Math.max(2, r * 0.06); octx.stroke();
      octx.fillStyle = o.pupil || TOL; octx.beginPath(); if (o.slit) octx.ellipse(x + fs * er * 0.3, y, er * 0.22, er * 0.7, 0, 0, 7); else octx.arc(x + fs * er * 0.35, y + er * 0.05, er * 0.45, 0, 7); octx.fill();
      if (o.brow !== false) { octx.strokeStyle = TOL; octx.lineWidth = r * 0.1; const inner = ex < sh ? 1 : -1; octx.beginPath(); octx.moveTo(x - inner * er * 1.1, y - er * 1.45); octx.lineTo(x + inner * er * 1.0, y - er * (o.sad ? 1.7 : 0.95)); octx.stroke(); } }
    if (o.mouth !== false) { const mx = H[0] + sh * r * 1.1, my = H[1] + r * (o.my ?? 0.42), mw = r * (o.mw || 0.34), op = o.open || 0; octx.fillStyle = '#3a0c10'; octx.strokeStyle = TOL; octx.lineWidth = Math.max(2, r * 0.07);
      octx.beginPath(); octx.moveTo(mx - mw, my); octx.quadraticCurveTo(mx, my + r * (0.06 + 0.5 * op) * (o.smile === false ? 0 : 1) - (o.frown ? r * 0.14 : 0), mx + mw, my); if (op > 0.05) { octx.quadraticCurveTo(mx, my - r * 0.04, mx - mw, my); octx.fill(); } octx.stroke();
      if (o.fangs) { octx.fillStyle = '#fff'; for (const s2 of [-0.55, 0.55]) { octx.beginPath(); octx.moveTo(mx + s2 * mw - r * 0.05, my - r * 0.01); octx.lineTo(mx + s2 * mw, my + r * (0.14 + 0.1 * op)); octx.lineTo(mx + s2 * mw + r * 0.05, my - r * 0.01); octx.closePath(); octx.fill(); octx.lineWidth = Math.max(1.5, r * 0.03); octx.stroke(); } } } }); }
const L2S = (o, x, y, z) => PS(o.localToWorld(new THREE.Vector3(x, y, z)));
// ---------- generic 2D quadruped (dog / lion / bull ...). Q: {x, y, z, s, d(+1 faces +x), ph, run(0..1), lie(0..1), leap} ----------
function toonQuad(Q, o) { const s = Q.s, d = Q.d ?? 1, run = Q.run ?? 1, lie = Q.lie || 0;
  const L = (lx, ly) => PS(new THREE.Vector3(Q.x + d * lx * s, (Q.y || 0) + ly * s, Q.z)); const q0 = SP(new THREE.Vector3(Q.x, (Q.y || 0) + 0.5 * s, Q.z)); if (q0.z > 1) return; const k = kAt(q0) * s; const m = w => w * k;
  const ph = Q.ph || 0, c = Math.cos(ph), sn = Math.sin(ph); const flex = 0.5 * (1 - c) * run; const bob = 0.04 * Math.sin(2 * ph) * run;
  const Hh = [-0.5 + 0.1 * flex, lerp(0.72 + bob + 0.03 * sn * run, 0.3, lie)], Sh = [0.45 - 0.06 * flex, lerp(0.8 + bob - 0.02 * sn * run, 0.36, lie)];
  const leg = (root, a, b, l1, l2, back) => { const e = [root[0] + l1 * Math.sin(a), root[1] - l1 * Math.cos(a)]; const a2 = back ? a + b : a - b; return [root, e, [e[0] + l2 * Math.sin(a2), e[1] - l2 * Math.cos(a2)]]; };
  const legs = []; for (const [far, off] of [[1, 0.45], [0, 0]]) { let fa, fb, ra, rb;
    if (Q.leap) { fa = 1.2; fb = 0.3; ra = -1.0; rb = 0.3; } else { const pf = ph + off, pr = ph + off + 0.3; fa = 0.8 * Math.cos(pf) * run + (far ? 0.06 : -0.03) * (1 - run); fb = 0.15 + 1.3 * Math.max(0, -Math.sin(pf)) * run; ra = -0.8 * Math.cos(pr) * run + 0.08; rb = 0.45 + 0.8 * Math.max(0, Math.sin(pr)) * run; }
    let F = leg([Sh[0] - 0.05, Sh[1] - 0.2], fa, fb, 0.36, 0.34, true), Rr = leg([Hh[0] + 0.06, Hh[1] - 0.12], ra, rb, 0.36, 0.38, false);
    if (lie > 0) { const Fl = [F[0], [Sh[0] + 0.15, 0.12], [Sh[0] + 0.5 - far * 0.08, 0.05]], Rl = [Rr[0], [Hh[0] + 0.32, 0.14], [Hh[0] + 0.05 + far * 0.05, 0.05]]; F = F.map((p, i) => [lerp(p[0], Fl[i][0], lie), lerp(p[1], Fl[i][1], lie)]); Rr = Rr.map((p, i) => [lerp(p[0], Rl[i][0], lie), lerp(p[1], Rl[i][1], lie)]); }
    legs.push({ far, F, R: Rr }); }
  const C = { L, k, m, Hh, Sh, d, s, ol: Math.max(2.5, 0.022 * k), Q };
  const col = o.col, col2 = o.col2 || shade(o.col), lw = o.legW || 0.15;
  const drawLegs = (lg, cc) => { tcap(lg.R.map(p => L(...p)), [m(lw * 1.4), m(lw), m(lw * 0.7)], cc); tcap(lg.F.map(p => L(...p)), [m(lw * 1.1), m(lw * 0.85), m(lw * 0.7)], cc);
    for (const p of [lg.R[2], lg.F[2]]) { const q = L(p[0] + 0.04, p[1] - 0.01); tell(q[0], q[1], m(lw * 0.6), m(lw * 0.38), 0, o.pawCol || cc); } };
  if (o.shadow !== false) { const g = L(0, -(Q.y || 0) / s + 0.01); tdo(() => { octx.globalAlpha *= 0.3 * (1 - clamp((Q.y || 0) / 1.5)); octx.fillStyle = '#000'; octx.beginPath(); octx.ellipse(g[0], g[1], m(0.75), m(0.08), 0, 0, 7); octx.fill(); }); }
  if (o.back) o.back(C); drawLegs(legs[0], col2);
  const tb = [Hh[0] - 0.05, Hh[1] + 0.02]; const sw = run ? sn : Math.sin(T_ * 2.2) * 0.6; const tl = o.tailL || 0.6;
  if (o.tail !== false) tcap([tb, [tb[0] - tl * 0.45, tb[1] + 0.1 + 0.06 * sw], [tb[0] - tl * 0.8, tb[1] + 0.05 + 0.14 * sw - 0.2 * lie], [tb[0] - tl, tb[1] - 0.05 + 0.18 * sw - 0.25 * lie]].map(p => L(...p)), [m(0.1), m(0.08), m(0.06), m(0.04)], o.tailCol || col);
  if (o.behind) o.behind(C);
  const Mm = [(Hh[0] + Sh[0]) / 2, (Hh[1] + Sh[1]) / 2 + 0.05 * (1 - lie)]; C.body = tcap([Hh, Mm, Sh].map(p => L(...p)), [m(o.hipW || 0.36), m(o.midW || 0.36), m(o.chestW || 0.44)], col);
  if (o.mid) o.mid(C); drawLegs(legs[1], col); if (o.front) o.front(C); return C; }
