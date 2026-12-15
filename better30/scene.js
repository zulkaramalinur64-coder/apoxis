// ================= 1% BETTER vs 1% WORSE — split screen staircase, 30 s =================
const D1 = 5, D2 = 23;
const HEAD_H = 300, GAP = 10, PH = (H - HEAD_H - GAP) / 2;
const panelY = i => HEAD_H + i * (PH + GAP);
const SW = 0.32, SHT = 0.14; // step width / height
const day = t => t < D1 ? 1 : Math.min(365, Math.round(1 + 364 * Math.pow(prog(t, D1, 25.4), 1.35)));
const dayF = t => t < D1 ? 1 : 1 + 364 * Math.pow(prog(t, D1, 25.4), 1.35);
const val = (d, up) => Math.pow(up ? 1.01 : 0.99, (d - 1) * 365 / 364);

const UP = { name: '1% BETTER', sub: 'x1.01 every day', col: '#ff2a3d', hex: 0xff2a3d, glow: 'rgba(255,55,70,0.7)', x0: 0, dir: 1, sky: ['#1a0a10', '#7a2030', '#ffb08a'] };
const DN = { name: '1% WORSE', sub: 'x0.99 every day', col: '#7f8fa6', hex: 0x6a7c96, glow: 'rgba(150,170,200,0.45)', x0: 2000, dir: -1, sky: ['#05070c', '#1c2638', '#5a6a84'] };
const ALL = [UP, DN];
const sOf = t => (dayF(t) - 1) / 3; // steps climbed (or descended)

// ---------- worlds ----------
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x14141c, 0.8); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc890, 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 60 }); key.shadow.bias = -0.0006; scene.add(key, key.target);
const rim = new THREE.PointLight(0xffffff, 5, 7, 1.5); scene.add(rim);
function skyTex(c) { return canvasTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c[0]); gr.addColorStop(0.55, c[1]); gr.addColorStop(0.75, c[2]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { g.globalAlpha = Math.random() * 0.6; g.fillStyle = '#fff'; g.fillRect(Math.random() * w, Math.random() * h * 0.45, 1.5, 1.5); } g.globalAlpha = 1; }); }
const NSTEP = 123;
function makeWorld(P) {
  const g = new THREE.Group(); scene.add(g); P.g = g; P.bg = skyTex(P.sky); P.fogC = new THREE.Color(P.sky[1]);
  const m1 = std(P === UP ? 0xd8d2cc : 0x7a808c, 0.85), m2 = std(P === UP ? 0xc8c0b8 : 0x6a707c, 0.85);
  const edge = new THREE.MeshBasicMaterial({ color: P === UP ? 0xff2a3d : 0x4a6a9a });
  for (let k = -12; k < NSTEP; k++) { const top = P.dir * Math.max(0, k) * SHT; const hgt = 30;
    const b = box(SW, hgt, 1.8, k % 2 ? m1 : m2, P.x0 + k * SW + SW / 2, top - hgt / 2, 0, g); b.receiveShadow = true;
    if (k >= 0 && k % 5 === 0) box(SW, 0.02, 1.82, edge, P.x0 + k * SW + SW / 2, top + 0.011, 0, g); }
  if (P === UP) { const pk = NSTEP * SHT, px = P.x0 + NSTEP * SW; P.peak = [px, pk]; box(4, 30, 3, m1, px + 2, pk - 15, 0, g);
    box(0.04, 1.4, 0.04, std(0x222222, 0.5, 0.5), px + 0.9, pk + 0.7, -0.4, g); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshBasicMaterial({ color: 0xff2a3d, side: THREE.DoubleSide })); fl.position.set(px + 1.22, pk + 1.2, -0.4); g.add(fl); P.flag = fl; }
  // far ridges
  const fm = std(new THREE.Color(P.sky[1]).lerp(new THREE.Color('#000'), 0.4).getHex(), 1, 0, { flatShading: true });
  for (let i = 0; i < 18; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), fm); h.scale.set(10 + rnd(i + P.x0) * 14, 6 + rnd(i + 3) * 10, 6); h.position.set(P.x0 - 20 + i * 4.5, P.dir * 6 - 8 + rnd(i + 9) * 6, -45 - rnd(i + 7) * 15); g.add(h); }
}
ALL.forEach(makeWorld);
const yAt = (P, x) => P.dir * Math.max(0, x - P.x0) / SW * SHT;

// ---------- characters ----------
UP.ch = makeChar(true); setBulk(UP.ch, 0.05); DN.ch = makeChar(false); DN.ch.glowCol = DN.glow; setBulk(DN.ch, 0.05);
const CLIMB = ph => { const p = gaitPose(ph, false); p.L[0] += 0.35; p.R[0] += 0.35; p.lean = 0.18; p.head = -0.1; return p; };
const SLUMP = (ph, t) => { const p = gaitPose(ph * 0.8, false); p.lean = 0.3; p.head = 0.55; p.aR = [1.3, 0.2, 1.5, 0]; return p; };
function place(P, t) { const ch = P.ch; ch.root.visible = true; const s = sOf(t) + 0.8, x = P.x0 + s * SW, ph = s * 2.4 + (t < D1 ? t * 3.2 : 0);
  const s2 = t < D1 ? 0.8 + 0.15 * Math.sin(t) : s; const xx = P.x0 + s2 * SW;
  if (P === UP) { const b = 0.05 + 0.55 * prog(dayF(t), 1, 300); setBulk(ch, b); ch.glowK = 0.35 + 0.4 * prog(dayF(t), 1, 365);
    if (t >= 25.4) { const [px, pk] = UP.peak; applyPose(ch, mixPose(STAND, breathe(VICTORY, t), ease(prog(t, 25.4, 25.8)))); standAt(ch, [px + 0.4, pk + 0.02, 0], [lerp(1, 0.2, prog(t, 25.5, 25.9)), 0, lerp(0, 1, prog(t, 25.5, 25.9))]); return; }
    applyPose(ch, t < D1 ? { ...gaitPose(ph, false) } : CLIMB(ph)); standAt(ch, [xx, yAt(P, xx) + 0.02, 0], [1, 0, 0]); return; }
  ch.grey = prog(dayF(t), 1, 120) * 0.85; ch.fat = 0.6 * prog(dayF(t), 20, 365); ch.phoneOn = t > D1 + 0.5; ch.glowK = 0.35 * (1 - ch.grey);
  applyPose(ch, t < D1 ? gaitPose(ph, false) : SLUMP(ph, t)); standAt(ch, [xx, yAt(P, xx) + 0.02, 0], [1, 0, 0]); }

// ---------- 2D ----------
const PADR = TT ? 150 : 60;
function pill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) {
  if (alpha <= 0) return; const c = col === true ? RED : col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; }
  octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function bigCaption(lines, t0, t1, t, y) { const a = prog(t, t0, t0 + 0.12) * (1 - prog(t, t1 - 0.15, t1)); if (a <= 0) return; const s = lerp(1.25, 1, easeOut(prog(t, t0, t0 + 0.25)));
  octx.save(); octx.translate(W / 2, y); octx.scale(s, s); lines.forEach(([str, col, size], k) => text(str, 0, k * size * 1.02, size, 900, col, 1, a, 'center', col === RED ? 'rgba(255,42,61,.85)' : null)); octx.restore(); }
const fmt = v => v >= 10 ? v.toFixed(1) : v.toFixed(2);
function panelFrame(i, P, t, appear) { const y0 = panelY(i), col = P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; octx.shadowColor = col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5);
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 70, 70, 900, col, 3, 1, 'left', P === UP ? col : null); text(P.sub, 46, y0 + 126, 30, 700, 'rgba(255,255,255,.75)', 2, 1, 'left'); octx.restore();
  const v = val(dayF(t), P === UP), big = P === UP ? 1 + 0.12 * Math.min(1, (v - 1) / 30) : 1;
  octx.save(); octx.globalAlpha = appear; text('YOU ARE', W - PADR, y0 + 52, 26, 800, 'rgba(255,255,255,.8)', 6, 1, 'right');
  octx.translate(W - PADR, y0 + 135); octx.scale(big, big); text(`${fmt(v)}x`, 0, 0, 104, 900, P === UP ? '#fff' : '#9aa6b8', 1, 1, 'right', P === UP ? col : null); octx.restore(); }
function rain(t, a, y0, h) { if (a <= 0) return; octx.save(); octx.beginPath(); octx.rect(0, y0, W, h); octx.clip(); octx.globalAlpha = 0.35 * a; octx.strokeStyle = '#c8d4e8'; octx.lineWidth = 2; octx.beginPath();
  for (let i = 0; i < 110; i++) { const x = rnd(i) * W * 1.2 - 60, y = y0 + (rnd(i + 3) * h + t * 1800) % h; octx.moveTo(x, y); octx.lineTo(x - 10, y + 40); } octx.stroke(); octx.restore(); }

function setWorld(P) { ALL.forEach(Q => { Q.g.visible = Q === P; Q.ch.root.visible = Q === P; }); scene.background = P.bg; scene.fog.color.copy(P.fogC); scene.fog.density = 0.012;
  key.color.copy(new THREE.Color(P.sky[2])); hemi.color.copy(new THREE.Color(P.sky[2])).lerp(new THREE.Color('#ffffff'), 0.4); rim.color.setHex(P.hex); }
function renderPanel(i, P, t, offY, hh) {
  setWorld(P); const ch = P.ch; const p = new THREE.Vector3(); ch.root.getWorldPosition(p);
  const dim = P === DN ? 1 - 0.55 * prog(dayF(t), 1, 365) : 1; hemi.intensity = 0.8 * dim; key.intensity = 2.2 * dim;
  key.position.set(p.x - 6, p.y + 8, 6); key.target.position.set(p.x, p.y, 0); rim.intensity = 6; rim.position.set(p.x - 0.5, p.y + 1.0, 1.2);
  ensureSize(hh); camera.fov = 30; camera.updateProjectionMatrix(); const shk = 0.03 * pulse(t, D1, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(p.x + 0.4 + (rnd(kk + i) - 0.5) * shk, p.y + 1.25 + (rnd(kk + i + 3) - 0.5) * shk, 5.4); camera.lookAt(p.x + 0.4, p.y + 0.45 - 0.15 * P.dir, 0);
  bloom.strength = 0.45; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY; drawSticks([ch], null, t);
  if (P === UP) rain(t, (t > 19 && t < 22.8 ? 1 : 0), offY, hh);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${P === DN ? 0.45 + 0.35 * prog(dayF(t), 1, 365) : 0.4})`); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore(); }
function renderHero(t) {
  const P = UP; setWorld(P); const ch = P.ch; const p = new THREE.Vector3(); ch.root.getWorldPosition(p); hemi.intensity = 0.9; key.intensity = 2.4;
  key.position.set(p.x - 6, p.y + 8, 6); key.target.position.set(p.x, p.y, 0); rim.intensity = 10; rim.position.set(p.x - 0.5, p.y + 1.2, 1.3);
  ensureSize(H); camera.fov = 46; camera.updateProjectionMatrix(); const shk = 0.06 * pulse(t, D2, 0.4) + 0.06 * pulse(t, 25.4, 0.3); const kk = Math.floor(t * 60);
  const u = ease(prog(t, 25.3, 26.8)); const dist = lerp(5.2, 9.5, u);
  camera.position.set(p.x - 0.2 - 1.5 * u + (rnd(kk) - 0.5) * shk, p.y + 1.2 + 0.4 * u + (rnd(kk + 3) - 0.5) * shk, dist); camera.lookAt(p.x - 0.2 - 1.3 * u, p.y + 0.75 - 1.0 * u, 0);
  if (P.flag) P.flag.rotation.y = 0.25 * Math.sin(t * 6);
  bloom.strength = 0.7; composer.render(); octx.drawImage(renderer.domElement, 0, 0, W, H); HH = H; OFFY = 0;
  ch.glowK = 0.8; drawSticks([ch], null, t);
  octx.save(); octx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const ph = (t * (0.3 + rnd(i) * 0.4) + rnd(i + 9)) % 1; const x = rnd(i + 3) * W, y = H * 0.9 - ph * H * 0.6;
    octx.globalAlpha = Math.sin(ph * Math.PI) * 0.5; octx.fillStyle = RED; octx.shadowColor = RED; octx.shadowBlur = 12; octx.beginPath(); octx.arc(x, y, 2.5 + 2.5 * rnd(i + 5), 0, 7); octx.fill(); } octx.restore();
  const v = octx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  ALL.forEach(P => place(P, t));
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#0b070a'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    ALL.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    ALL.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    const bu = prog(t, 21.0, 22.78) * (t < 22.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.5 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { pill(`DAY ${day(t)}`, 180, true, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 330);
      const caps = [[0.4, 4.8, 'SAME START. SAME DAY 1.', '#fff'], [5.1, 8.8, '1% BETTER. EVERY DAY.', '#ff8a96'], [9.0, 12.8, '1% WORSE. EVERY DAY.', '#aab6c8'], [13.0, 16.6, 'NOBODY NOTICES 1%.', '#fff'], [16.8, 18.8, 'NOT FOR MONTHS.', '#fff'],
        [19.0, 21.0, 'IT RAINS. HE CLIMBS.', '#fff'], [21.2, 22.75, 'THEN THE MATH KICKS IN...', RED]];
      for (const [a, b, s, c] of caps) text(s, W / 2, 268, 38, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === RED ? 'rgba(255,42,61,.8)' : null);
      if (!TT) text('DISCIPLINE > MOTIVATION', W / 2, 1870, 24, 800, 'rgba(255,255,255,.28)', 8, prog(t, 0.5, 1), 'center'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  }
  if (t >= D2 && t < 27) {
    renderHero(t);
    if (!CLEAN) { const hy = TT ? 230 : 190; pill(`DAY ${day(t)}`, hy, true, prog(t, D2 + 0.1, D2 + 0.3), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), 360);
      const v = val(dayF(t), true), s = 1 + 0.15 * pulse(t, 25.4, 0.4); octx.save(); octx.translate(W / 2, hy + 200); octx.scale(s, s); text(`${fmt(v)}x`, 0, 0, 170, 900, RED, 2, prog(t, D2 + 0.2, D2 + 0.5), 'center', 'rgba(255,42,61,.9)'); octx.restore();
      text(`1% WORSE: ${fmt(val(dayF(t), false))}x`, W / 2, hy + 330, 40, 800, '#9aa6b8', 4, prog(t, D2 + 0.5, D2 + 0.8), 'center');
      bigCaption([['SMALL STEPS.', '#fff', 96]], 23.6, 24.6, t, 1330); bigCaption([['EVERY DAY.', '#fff', 96]], 24.6, 25.4, t, 1330); bigCaption([['37x STRONGER.', RED, 110]], 25.5, 26.95, t, 1330); }
    overlay('#fff', 0.8 * pulse(t, D2, 0.3));
  }
  if (t >= 27) { overlay('#000', 1); const a1 = easeOut(prog(t, 27.1, 27.5));
    text('0.99³⁶⁵ = 0.03', W / 2, 720 - 20 * (1 - a1), 60, 700, '#9a9ca2', 2, a1);
    text('1.01³⁶⁵ = 37.8', W / 2, 810 - 20 * (1 - a1), 60, 800, '#f2f2f2', 2, prog(t, 27.35, 27.65));
    const a2 = prog(t, 27.9, 28.0); if (a2 > 0) { const s2 = lerp(1.35, 1, easeOut(prog(t, 27.9, 28.25))); octx.save(); octx.translate(W / 2, 1010); octx.scale(s2, s2); octx.globalAlpha = a2;
      octx.font = `900 110px ${FONT}`; octx.letterSpacing = '2px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(255,42,61,1)'; octx.shadowBlur = 40 + 30 * pulse(t, 27.9, 0.6); octx.fillStyle = RED; octx.fillText('SMALL DAYS.', 1, 0); octx.fillText('BIG YEARS.', 1, 122); octx.restore(); }
    overlay(RED, 0.2 * pulse(t, 27.9, 0.3)); overlay('#000', prog(t, 29.2, 30)); }
  overlay('#000', Math.max(t < 0.1 ? 1 - t / 0.1 : 0, Math.max(0, 1 - Math.abs(t - 27) / 0.15)));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
