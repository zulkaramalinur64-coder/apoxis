// ================= 3-PANEL MYTH LAYOUT (Stampede format): three windows, same beast, one survives =================
// scene defines: PANELS [{name, sub, col, glow, stamp, outT, ch, meters(t)}], PANEL_WORLD(P, t) -> cam, FINAL_WORLD(t) -> cam,
//                FINAL_CH, CAPS3 [[a,b,text,col]], FINAL_TEXT [[a,b,text,col,size,dy]], FINAL_PILL, FINAL_SUB
const HEAD_H = 300, PH = 500, GAP = 10; const panelY = i => HEAD_H + i * (PH + GAP);
const PADR = TT ? 150 : 60;
function panelFrame(i, P, t, appear) {
  const y0 = panelY(i), out = t >= P.outT + 0.3, gq = clamp((t - P.outT - 0.3) / 0.6);
  if (out) { octx.save(); octx.beginPath(); octx.rect(0, y0, W, PH); octx.clip(); octx.globalCompositeOperation = 'saturation'; octx.globalAlpha = gq * 0.85; octx.fillStyle = '#808080'; octx.fillRect(0, y0, W, PH);
    octx.globalCompositeOperation = 'source-over'; octx.globalAlpha = 0.4 * gq + 0.25 * prog(t, 30.5, 32.6); octx.fillStyle = '#000'; octx.fillRect(0, y0, W, PH); octx.restore(); }
  const col = out ? mixHex(P.col, '#5c5f66', gq) : P.col;
  octx.save(); octx.globalAlpha = appear; octx.strokeStyle = col; octx.lineWidth = 3; if (!out) { octx.shadowColor = P.col; octx.shadowBlur = 18 + 20 * pulse(t, D1, 0.5); }
  octx.beginPath(); octx.moveTo(0, y0 + 1.5); octx.lineTo(W, y0 + 1.5); octx.moveTo(0, y0 + PH - 1.5); octx.lineTo(W, y0 + PH - 1.5); octx.stroke(); octx.restore();
  octx.save(); octx.globalAlpha = appear; octx.translate(lerp(-300, 0, easeOut(appear)), 0);
  text(P.name, 44, y0 + 66, P.name.length > 8 ? 60 : 68, 900, col, 3, 1, 'left', out ? null : P.col); text(P.sub, 46, y0 + 120, 28, 600, 'rgba(255,255,255,.8)', 1, 1, 'left', 'rgba(0,0,0,.9)'); octx.restore();
  const m = Math.max(0, Math.round(P.meters(Math.min(t, P.outT))));
  octx.save(); octx.globalAlpha = appear; text('METERS', W - PADR, y0 + 52, 26, 800, out ? '#6b6e75' : 'rgba(255,255,255,.85)', 6, 1, 'right', 'rgba(0,0,0,.9)');
  text(String(m), W - PADR, y0 + 128, 96, 900, out ? '#6b6e75' : '#fff', 1, 1, 'right', out ? null : P.col); octx.restore();
  if (out && P.stamp) { const sa = prog(t, P.outT + 0.45, P.outT + 0.65), ss = lerp(1.8, 1, easeOut(sa)); octx.save(); octx.globalAlpha = sa; octx.translate(W - PADR - 150, y0 + 250); octx.rotate(-0.16); octx.scale(ss, ss);
    octx.font = `900 46px ${FONT}`; octx.letterSpacing = '6px'; const w = octx.measureText(P.stamp).width + 60; octx.strokeStyle = '#ff2a3d'; octx.lineWidth = 6; octx.beginPath(); octx.roundRect(-w / 2, -36, w, 72, 10); octx.stroke();
    octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#ff2a3d'; octx.fillText(P.stamp, 3, 3); octx.restore(); }
}
function ppill(label, y, col, alpha = 1, scale = 1, w = 330, fs = 58) { if (alpha <= 0) return; const c = col || null; octx.save(); octx.globalAlpha = alpha; octx.translate(W / 2, y); octx.scale(scale, scale);
  octx.fillStyle = 'rgba(6,6,8,.9)'; octx.strokeStyle = c || 'rgba(255,255,255,.6)'; octx.lineWidth = 3; if (c) { octx.shadowColor = c; octx.shadowBlur = 30; } octx.beginPath(); octx.roundRect(-w / 2, -fs * 0.8, w, fs * 1.6, fs * 0.8); octx.fill(); octx.stroke(); octx.shadowBlur = 0;
  octx.font = `800 ${fs}px ${FONT}`; octx.letterSpacing = '3px'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = c || '#fff'; octx.fillText(label, 2, 4); octx.restore(); }
function renderPanel(i, P, t, offY, hh) {
  fx = []; fx2 = []; const cam = PANEL_WORLD(P, t);
  ensureSize(hh); camera.fov = cam.fov; camera.updateProjectionMatrix();
  const shk = 0.03 * pulse(t, D1, 0.3) + 0.08 * pulse(t, P.outT, 0.3) + 0.012; const kk = Math.floor(t * 60);
  camera.position.set(cam.cp[0] + (rnd(kk + i) - 0.5) * shk, cam.cp[1] + (rnd(kk + 3 + i) - 0.5) * shk, cam.cp[2]); camera.lookAt(...cam.look);
  if (!window.BG2D) { bloom.strength = BLOOM; composer.render(); octx.drawImage(renderer.domElement, 0, offY, W, hh); }
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY; T_ = t; if (window.BG2D) BG2D(t, P);
  drawFx(t); if (window.TOON) TOON(t, 0, P); drawClipped(P.ch, t); if (window.TOON) TOON(t, 1, P); drawFx2(t); if (window.PANEL_POST) PANEL_POST(P, t, offY, hh);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.25, W / 2, offY + hh / 2, Math.max(W, hh) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  octx.restore();
}
function drawClipped(c, t) { if (!c.root.visible) return; if (c.clipY == null) { drawSticks([c], null, t); return; } c.root.updateMatrixWorld(true); const v = new THREE.Vector3(); c.pelvis.getWorldPosition(v); const e = scrW(v.x, c.clipY, v.z); octx.save(); octx.beginPath(); octx.rect(0, 0, W, e.y); octx.clip(); drawSticks([c], null, t); octx.restore(); }
const clock = t => `0:${String(Math.floor(Math.min(t, 59))).padStart(2, '0')}`;
window.renderFrame = function (t) {
  frameBegin(t);
  if (t < D2) {
    const hg = octx.createLinearGradient(0, 0, 0, HEAD_H); hg.addColorStop(0, '#000'); hg.addColorStop(1, '#120709'); octx.fillStyle = hg; octx.fillRect(0, 0, W, HEAD_H);
    PANELS.forEach((P, i) => { const ap = easeOut(prog(t, i * 0.12, 0.4 + i * 0.12)); if (ap <= 0) return; octx.save(); octx.translate(lerp(W, 0, ap), 0); renderPanel(i, P, t, panelY(i), PH); octx.restore(); });
    PANELS.forEach((P, i) => { const ap = prog(t, 0.2 + i * 0.12, 0.55 + i * 0.12); if (ap > 0 && !CLEAN) panelFrame(i, P, t, ap); });
    PANELS.forEach((P, i) => { const f = 0.6 * pulse(t, P.outT, 0.18); if (f > 0.01) overlay('#fff', f, panelY(i), PH); });
    const bu = prog(t, 30.8, 32.78) * (t < 32.78 ? 1 : 0); if (bu > 0) { const gr = octx.createLinearGradient(0, H, 0, H - 900 * bu); gr.addColorStop(0, `rgba(255,42,61,${0.55 * bu})`); gr.addColorStop(1, 'rgba(255,42,61,0)'); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); }
    if (!CLEAN) { ppill(clock(t), 180, null, prog(t, 0.3, 0.6), 1 + 0.15 * pulse(t, D1, 0.35), 250);
      for (const [a, b, s, c] of CAPS3) text(s, W / 2, 268, 36, 800, c, 4, prog(t, a, a + 0.2) * (1 - prog(t, b - 0.2, b)), 'center', c === '#ff2a3d' ? 'rgba(255,42,61,.8)' : 'rgba(0,0,0,.9)'); }
    overlay('#fff', 0.35 * pulse(t, D1, 0.25));
  } else {
    fx = []; fx2 = []; const cam = FINAL_WORLD(t); render3D(cam, 0.06 * pulse(t, D2, 0.4) + 0.025 + SHAKE(t), BLOOM + 0.1); if (window.BG2D) BG2D(t, null);
    drawFx(t); if (window.TOON) TOON(t, 0, null); drawClipped(FINAL_CH, t); if (window.TOON) TOON(t, 1, null); drawFx2(t); if (window.POST) POST(t); vignette(0.5);
    if (!CLEAN) { const hy = TT ? 230 : 190; ppill(FINAL_PILL, hy, RED, prog(t, D2 + 0.1, D2 + 0.3) * (1 - prog(t, 38.6, 39.2)), lerp(1.4, 1, easeOut(prog(t, D2 + 0.1, D2 + 0.45))), FINAL_PILL.length * 34 + 120);
      text(FINAL_SUB, W / 2, hy + 95, 32, 800, 'rgba(255,255,255,.9)', 5, prog(t, D2 + 0.4, D2 + 0.7) * (1 - prog(t, 38.6, 39.2)), 'center', 'rgba(0,0,0,.9)');
      for (const [a, b, s, c, sz, dy] of FINAL_TEXT) text(s, W / 2, hy + (dy || 160), sz || 40, 900, c || '#fff', 4, prog(t, a, a + 0.3) * (1 - prog(t, b - 0.4, b)), 'center', c === RED ? REDA(.85) : 'rgba(0,0,0,.9)'); }
  }
  frameEnd(t, (t >= D2 ? 0.8 * pulse(t, D2, 0.3) : 0) + (window.FLASH ? FLASH(t) : 0));
};
