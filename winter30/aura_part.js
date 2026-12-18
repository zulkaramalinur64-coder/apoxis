const scrV = v => scrW(v.x, v.y, v.z);
function drawAura(t, i, c) { const I = auraI(t, i); if (I <= 0.01) return; const [r, g, b] = COLS[i];
  c.root.updateMatrixWorld(true); c.pelvis.getWorldPosition(_p); const pe = scrV(_p); c.neck.getWorldPosition(_p); const hd = scrV(_p); c.pelvis.getWorldPosition(_p); const gy = PHASE === "push" ? 0 : Math.max(0, _p.y - 0.62), ft = scrW(_p.x, gy, _p.z), refH = Math.abs(scrW(_p.x, gy + 1.6, _p.z).y - ft.y) * (PHASE === "push" ? 0.55 : 0.85);
  const hgt = Math.max(40, refH, ft.y - hd.y), cx = pe.x, k = hgt; { const by0 = (hd.y + ft.y) / 2; const dg = octx.createRadialGradient(cx, by0, k * 0.2, cx, by0, k * 1.1); dg.addColorStop(0, 'rgba(0,0,0,0.55)'); dg.addColorStop(1, 'rgba(0,0,0,0)'); octx.fillStyle = dg; octx.fillRect(cx - k * 1.1, by0 - k * 1.1, k * 2.2, k * 2.2); } octx.save(); octx.globalCompositeOperation = 'lighter';
  // floor ring
  octx.save(); octx.translate(ft.x, ft.y); octx.scale(1, 0.28); const fr = k * (0.55 + 0.25 * I); let gr = octx.createRadialGradient(0, 0, 0, 0, 0, fr); gr.addColorStop(0, `rgba(${r},${g},${b},${0.5 * Math.min(1, I)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); octx.fillStyle = gr; octx.fillRect(-fr, -fr, fr * 2, fr * 2); octx.restore();
  // shock rings on drops
  for (const d of [DROP1, DROP2]) { const tt = t - d; if (tt > 0 && tt < 0.8) { octx.save(); octx.translate(ft.x, ft.y); octx.scale(1, 0.28); octx.strokeStyle = `rgba(${r},${g},${b},${1 - tt / 0.8})`; octx.lineWidth = 0.05 * k * (1 - tt / 0.8) + 2; octx.beginPath(); octx.arc(0, 0, k * (0.3 + 2.2 * tt), 0, 7); octx.stroke(); octx.restore(); } }
  // body glow
  const by = (hd.y + ft.y) / 2; gr = octx.createRadialGradient(cx, by, 0, cx, by, k * 0.95); gr.addColorStop(0, `rgba(${r},${g},${b},${0.35 * Math.min(1.2, I)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); octx.fillStyle = gr; octx.fillRect(cx - k, by - k, k * 2, k * 2);
  // flame tongues
  const N = Math.round(40 + 40 * Math.min(1.5, I));
  for (let j = 0; j < N; j++) { const sp = 0.9 + 0.8 * rnd(j * 3 + i); const p = (t * sp + rnd(j * 7 + i * 3)) % 1; const side = rnd(j * 11 + i) * 2 - 1;
    const x0 = cx + side * k * (0.16 + 0.1 * Math.abs(side)) * (0.8 + 0.3 * I), y0 = ft.y - k * (0.05 + 0.8 * rnd(j * 5 + i * 7));
    const fx = x0 + Math.sin(t * 7 + j) * k * 0.03 + side * p * k * 0.06, fy = y0 - p * k * (0.45 + 0.35 * I); const rr = k * (0.13 + 0.08 * I) * (1 - p * 0.8) * (0.6 + 0.6 * rnd(j));
    if (rr < 1) continue; const a = (1 - p) * Math.min(1, p * 6) * 0.95 * Math.min(1.3, I);
    gr = octx.createRadialGradient(fx, fy, 0, fx, fy, rr); gr.addColorStop(0, `rgba(255,255,255,${a * 0.9})`); gr.addColorStop(0.3, `rgba(${r},${g},${b},${a})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    octx.fillStyle = gr; octx.beginPath(); octx.ellipse(fx, fy, rr * 0.45, rr * 1.7, Math.sin(t * 5 + j) * 0.15, 0, 7); octx.fill(); }
  // final burst: flame pillar + expanding glow
  if (t > DROP2) { const tt = t - DROP2, pa = Math.min(1, tt / 0.12) * (0.75 + 0.25 * Math.sin(t * 30)); const top = hd.y - k * (1.2 + 2.5 * Math.min(1, tt / 0.35));
    gr = octx.createLinearGradient(0, ft.y, 0, top); gr.addColorStop(0, `rgba(255,255,255,${0.4 * pa})`); gr.addColorStop(0.25, `rgba(${r},${g},${b},${0.7 * pa})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    octx.fillStyle = gr; const pw = k * (0.38 + 0.08 * Math.sin(t * 23)); octx.beginPath(); octx.moveTo(cx - pw, ft.y); octx.quadraticCurveTo(cx - pw * 0.6, (ft.y + top) / 2, cx, top); octx.quadraticCurveTo(cx + pw * 0.6, (ft.y + top) / 2, cx + pw, ft.y); octx.fill();
    const R2 = k * (0.6 + 3 * tt); gr = octx.createRadialGradient(cx, by, 0, cx, by, R2); gr.addColorStop(0, `rgba(${r},${g},${b},${0.5 * Math.exp(-tt * 2)})`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); octx.fillStyle = gr; octx.fillRect(cx - R2, by - R2, R2 * 2, R2 * 2);
    for (let m = 0; m < 3; m++) { const q = tt - m * 0.12; if (q > 0 && q < 0.9) { octx.save(); octx.translate(ft.x, ft.y); octx.scale(1, 0.3); octx.strokeStyle = `rgba(255,${120 + 60 * m},${120 + 60 * m},${1 - q / 0.9})`; octx.lineWidth = k * 0.05 * (1 - q / 0.9) + 2; octx.beginPath(); octx.arc(0, 0, k * (0.4 + 3.2 * q), 0, 7); octx.stroke(); octx.restore(); } } }
  // rising streaks + sparks
  octx.lineCap = 'round'; for (let j = 0; j < 10 + 10 * I; j++) { const p = (t * (1.6 + rnd(j + 40)) + rnd(j * 13 + i)) % 1; const x = cx + (rnd(j * 17 + i) - 0.5) * k * 0.9, y = ft.y - p * k * 1.6;
    octx.strokeStyle = `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 120)},${Math.min(255, b + 120)},${(1 - p) * 0.8})`; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x, y + k * 0.08 * (0.5 + I)); octx.stroke(); }
  // lightning on beats when hot
  const lz = I > 0.9 ? beatEnv(t, BEAT, 14) : 0; if (lz > 0.15) { const kk = Math.floor(t * 2); octx.strokeStyle = `rgba(255,255,255,${lz})`; octx.shadowColor = `rgb(${r},${g},${b})`; octx.shadowBlur = 20; octx.lineWidth = 2.5;
    for (let m = 0; m < 2; m++) { let x = cx + (rnd(kk * 7 + m + i * 5) - 0.5) * k * 0.7, y = hd.y - k * 0.25; octx.beginPath(); octx.moveTo(x, y); for (let s = 0; s < 7; s++) { x += (rnd(kk * 31 + s * 3 + m + i) - 0.5) * k * 0.18; y += k * 0.12; octx.lineTo(x, y); } octx.stroke(); } }
  octx.restore(); }
