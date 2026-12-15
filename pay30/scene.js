// ================= SAME PAYCHECK — 30 s =================
const D1 = 5, D2 = 23, SEG = 1.4;
const GREEN = '#3ddc84';
const youFat = 0.3; setBulk(you, 0); setBulk(him, 0);
// montage beats: [act, label, amount]
const YOU_B = [['sofa', 'FOOD DELIVERY', -34], ['bed', 'NEW SNEAKERS', -220], ['slouch', 'GAME SKINS', -90], ['sofa', 'FOOD DELIVERY', -29], ['bed', 'NEW HEADPHONES', -310], ['slouch', 'TAXI. AGAIN.', -45], ['sofa', 'FOOD DELIVERY', -38], ['bed', 'SUBSCRIPTIONS', -60], ['slouch', 'ENERGY DRINKS', -48], ['sofa', '"I DESERVE IT"', -150]];
const HIM_B = [['desk', 'SIDE HUSTLE', 150], ['read', 'FREE LIBRARY BOOK', 0], ['push', 'HOME WORKOUT', 0], ['desk', 'FREELANCE', 300], ['run', 'WALKED. NO TAXI.', 0], ['desk', 'SIDE HUSTLE', 150], ['read', 'LEARNED A SKILL', 0], ['desk', 'FREELANCE', 300], ['push', 'HOME WORKOUT', 0], ['desk', 'SIDE HUSTLE', 150]];
const YOU_INTRO = [[0.6, 'PAYDAY!', 1000], [2.0, 'FOOD DELIVERY', -38], [3.4, 'NEW HOODIE', -70]];
const HIM_INTRO = [[0.6, 'PAYDAY.', 1000], [2.0, 'SAVED 30%', 0], [3.4, 'SIDE HUSTLE', 150]];
function events(intro, beats) { const ev = intro.map(([t, l, a]) => ({ t, l, a })); beats.forEach(([act, l, a], i) => ev.push({ t: D1 + i * SEG, l, a, act })); return ev; }
const EV_Y = events(YOU_INTRO, YOU_B), EV_H = events(HIM_INTRO, HIM_B);
const balAt = (ev, t) => ev.reduce((s, e) => s + (t >= e.t + 0.15 ? e.a : 0), 0);
const lastEv = (ev, t) => { let r = null; for (const e of ev) if (t >= e.t) r = e; return r; };
const money = v => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
const dayNum = t => t < D1 ? 1 : t < 19 ? Math.max(1, Math.round(1 + 29 * prog(t, D1, 18.8))) : 30;
let popsY = [], popsH = [];

function topScene(t) { // YOU
  const R = roomA; const ch = you; resetChar(ch); setItems(R, t < D1 ? 0.05 : clamp(prog(t, D1, 19) * 0.9 + 0.05)); ch.fat = youFat * prog(t, D1, 23); ch.tag = 'YOU'; ch.tagCol = '#fff';
  const ping = [0.6, 2.0, 3.4].some(c => t >= c && t < c + 0.5); R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = camWide, cap = null;
  if (t < D1) { setTod(R, 'evening'); sitSofa(ch, breathe(SOFA_PHONE, t, 0.6)); ch.phoneOn = true; cam = { cp: lerp3([1.3, 2.2, 3.6], [0.8, 1.9, 3.1], prog(t, 0, 5)), look: [-2.2, 0.75, 1.1], fov: 44 }; }
  else if (t < 19) { const seg = Math.min(9, Math.floor((t - D1) / SEG)), lt = (t - D1) - seg * SEG; const act = YOU_B[seg][0]; setTod(R, seg % 2 ? 'evening' : 'dark');
    if (act === 'sofa') { sitSofa(ch, breathe(SOFA_PHONE, t)); ch.phoneOn = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; }
    else if (act === 'slouch') { sitSofa(ch, breathe(SOFA_SLOUCH, t)); ch.phoneOn = true; cam = camDrift(camWide, t); }
    else { lieInBed(ch, LIE_PHONE); ch.phoneOn = true; cam = { cp: [0.5, 1.7, 0.3], look: [-1.9, 0.7, -1.4], fov: 44 }; }
    cam = { ...cam, cp: [cam.cp[0] - lt * 0.1, cam.cp[1], cam.cp[2] - lt * 0.1] }; }
  else { setTod(R, 'dark'); sitSofa(ch, breathe(mixPose(SOFA_PHONE, SOFA_SLOUCH, ease(prog(t, 20, 21))), t, 0.4)); ch.phoneOn = true; cam = { cp: lerp3([1.2, 2.2, 3.6], [0.2, 1.6, 2.6], ease(prog(t, 19, 22.8))), look: [-2.3, 0.8, 1.1], fov: 44 }; }
  const e = lastEv(EV_Y, t); if (t < 19 && e) cap = { s: e.l, a: 1, pop: pulse(t, e.t, 0.25) };
  if (t >= 19.4) cap = { s: 'CARD DECLINED', a: 1, pop: pulse(t, 19.4, 0.3), red: true };
  return { R, cam, chars: [ch], cap, ping };
}
function botScene(t) { // HIM
  const R = roomB; R.table.visible = true; const ch = him; resetChar(ch); setItems(R, t < D1 ? 0 : clamp(prog(t, D1, 19))); ch.fat = 0; ch.tag = TT ? null : 'HIM'; ch.tagCol = RED;
  R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  let cam = camWide, cap = null, inStreet = false;
  const deskType = () => { const ty = Math.sin(t * 18) * 0.12; sitDesk(ch, { ...DESK_T, aL: [0.75, 0.12, 0.95 + ty, 0], aR: [0.75, 0.12, 0.95 - ty, 0] }); R.screen.material.color.setHex(0xcfe2ff); R.screenLight.intensity = 1.2; };
  if (t < D1) { setTod(R, 'day', 'evening', prog(t, 2, 5), 1); deskType(); cam = { cp: lerp3([3.4, 2.0, 0.6], [3.0, 1.8, 0.1], prog(t, 0, 5)), look: [1.6, 0.85, -1.7], fov: 44 }; }
  else if (t < 19) { const seg = Math.min(9, Math.floor((t - D1) / SEG)), lt = (t - D1) - seg * SEG; const act = HIM_B[seg][0]; setTod(R, seg % 2 ? 'dawn' : 'day', 'day', 0, 1);
    if (act === 'desk') { deskType(); cam = { cp: [3.3, 1.9, 0.4], look: [1.6, 0.85, -1.7], fov: 44 }; }
    else if (act === 'read') { sitSofa(ch, breathe(READ, t, 0.5)); ch.book = true; cam = { cp: [0.9, 2.0, 3.2], look: [-2.2, 0.75, 1.1], fov: 44 }; }
    else if (act === 'push') { pushup(ch, t); cam = { cp: [2.6, 1.3, 2.8], look: [0.5, 0.35, 0.55], fov: 44 }; }
    else { inStreet = true; applyPose(ch, gaitPose(t * 9, false)); standAt(ch, [SX, 0.08, -0.4], [1, 0, 0]); scroll.position.x = SX - 20 - ((t - 5) * 2.5) % 27; cam = { cp: [SX + 0.4, 0.9, 3.4], look: [SX + 0.2, 1.35, -0.4], fov: 44 }; }
    if (!inStreet) cam = { ...cam, cp: [cam.cp[0] - lt * 0.1, cam.cp[1], cam.cp[2] - lt * 0.1] }; }
  else { setTod(R, 'dawn', 'day', prog(t, 19, 22), 1); deskType(); cam = { cp: lerp3([3.4, 2.0, 0.6], [2.9, 1.7, -0.1], ease(prog(t, 19, 22.8))), look: [1.6, 0.85, -1.7], fov: 44 }; }
  const e = lastEv(EV_H, t); if (t < 19 && e) cap = { s: e.l, a: 1, pop: pulse(t, e.t, 0.25) };
  if (t >= 19.4) cap = { s: 'STILL BUILDING', a: prog(t, 19.4, 19.7) };
  return { R, cam, chars: [ch], cap, inStreet };
}
function fullScene(t) { // 23-30 one room, both
  const R = roomB; setTod(R, 'day', 'day', 0, 1); setItems(R, 1); R.table.visible = false;
  R.phone.material.emissive.setHex(0); R.phoneLight.intensity = 0; R.screen.material.color.setHex(0x111111); R.screenLight.intensity = 0;
  resetChar(you); resetChar(him); you.fat = youFat;
  const up = ease(prog(t, 27.0, 28.2));
  if (up <= 0) { sitSofa(you, breathe(mixPose(SOFA_SLOUCH, { ...SOFA_PHONE, head: 0.05, aR: [0.2, 0.1, 0.3, 0] }, ease(prog(t, 23.6, 24.6))), t, 0.5)); you.phoneOn = t < 25.8; }
  else { applyPose(you, mixPose({ ...SIT, head: -0.05 }, STAND, up)); orient(you, [1, 0, 0]); pelvisAt(you, [lerp(SOFA.pel[0], -2.3, up), lerp(SOFA.pel[1], 0.47, up), lerp(SOFA.pel[2], 1.15, up)]); }
  const reach = ease(prog(t, 26.0, 26.8)) * (1 - ease(prog(t, 28.2, 28.8)));
  applyPose(him, breathe(mixPose(STAND, REACH_OUT, reach), t)); standAt(him, [-1.38, 0, 1.2], [-1, 0, 0.05]);
  you.tag = 'YOU · TODAY'; you.tagCol = '#ffffff';
  const sw = prog(t, 23.3, 23.45); him.tag = sw < 1 ? (rnd(Math.floor(t * 30)) > 0.5 ? 'HIM' : 'YOU') : 'YOU · +1 YEAR'; him.tagCol = RED; him.tagLift = 0.22;
  const c = ease(prog(t, 23, 25)), c2 = ease(prog(t, 26, 29.5));
  const cam = { cp: lerp3(lerp3([-1.4, 2.3, 6.2], [-1.75, 1.6, 4.8], c), [-1.9, 1.4, 4.5], c2), look: lerp3([-1.85, 0.95, 1.0], [-1.9, 0.95, 1.15], c2), fov: lerp(52, 50, c2) };
  return { R, cam, chars: [you, him] };
}
function renderPass(S, offY, hh, t, after) {
  roomA.g.visible = S.R === roomA && !S.inStreet; roomB.g.visible = S.R === roomB && !S.inStreet; street.visible = !!S.inStreet;
  you.root.visible = S.chars.includes(you); him.root.visible = S.chars.includes(him);
  scene.background.setHex(S.inStreet ? 0x2a2436 : 0x060607); scene.fog.color.copy(scene.background); scene.fog.density = S.inStreet ? 0.012 : 0.02;
  ensureSize(hh); camera.fov = S.cam.fov; camera.updateProjectionMatrix();
  const shk = 0.04 * pulse(t, D2, 0.35) + 0.03 * pulse(t, 19.4, 0.3); const kk = Math.floor(t * 60);
  camera.position.set(S.cam.cp[0] + (rnd(kk) - 0.5) * shk, S.cam.cp[1] + (rnd(kk + 3) - 0.5) * shk, S.cam.cp[2]); camera.lookAt(...S.cam.look);
  composer.render();
  octx.drawImage(renderer.domElement, 0, offY, W, hh);
  octx.save(); octx.beginPath(); octx.rect(0, offY, W, hh); octx.clip(); HH = hh; OFFY = offY;
  if (S.ping && !S.inStreet) drawPing(S, t);
  drawSticks(S.chars, S.R, t);
  const v = octx.createRadialGradient(W / 2, offY + hh / 2, hh * 0.3, W / 2, offY + hh / 2, hh * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); octx.fillStyle = v; octx.fillRect(0, offY, W, hh);
  if (after) after();
  octx.restore();
}
function drawPing(S, t) { }
// ---------- 2D money fx ----------
function moneyPops(ev, ch, t, offY, hh) { if (CLEAN) return; for (const e of ev) { const d = t - e.t; if (d < 0 || d > 1.1 || !e.a) continue; const q = scr(ch.neck, 0, 0.3, 0); const pos = e.a > 0;
    const a = prog(d, 0, 0.08) * (1 - prog(d, 0.8, 1.1)); const s = lerp(1.5, 1, easeOut(prog(d, 0, 0.2)));
    octx.save(); octx.translate(clamp(q.x + 190, 200, W - 260), clamp(q.y - 40 - d * 90, offY + 150, offY + hh - 120)); octx.scale(s, s);
    text((pos ? '+' : '') + money(e.a), 0, 0, 64, 900, pos ? GREEN : RED, 1, a, 'center', pos ? 'rgba(61,220,132,.8)' : 'rgba(255,42,61,.85)'); octx.restore(); } }
function balance(label, v, y, col, alpha, pop) { if (alpha <= 0 || CLEAN) return; octx.save(); octx.globalAlpha = alpha; const x = TT ? 270 : 300; octx.translate(x, y); const s = 1 + 0.2 * pop; octx.scale(s, s);
  octx.font = `700 22px ${FONT}`; octx.letterSpacing = '4px'; octx.textAlign = 'left'; octx.textBaseline = 'middle'; octx.fillStyle = 'rgba(255,255,255,.6)'; octx.fillText(label, 0, -22);
  octx.font = `900 44px ${FONT}`; octx.letterSpacing = '1px'; octx.shadowColor = 'rgba(0,0,0,.9)'; octx.shadowBlur = 14; octx.fillStyle = col; octx.fillText(money(v), 0, 16); octx.restore(); }
function captionC(c, y) { if (!c || c.a <= 0) return; const sc = 1 + 0.25 * (c.pop || 0); octx.save(); octx.translate(W / 2, y); octx.scale(sc, sc); text(c.s, 0, 0, 46, 900, c.red ? RED : '#fff', 4, c.a, 'center', c.red ? REDA(.9) : null); octx.restore(); }
function declined(t) { const d = t - 19.4; if (d < 0) return; const fl = Math.floor(t * 4) % 2 ? 0.12 : 0.04; overlay(RED, fl * (t < D2 ? 1 : 0), 0, HALF); }

window.renderFrame = function (t) {
  octx.setTransform(SC, 0, 0, SC, 0, 0); octx.globalAlpha = 1; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
  if (t < D2) {
    const A = topScene(t), B = botScene(t);
    renderPass(A, 0, HALF, t, () => moneyPops(EV_Y, you, t, 0, HALF)); renderPass(B, HALF, HALF, t, () => { if (!B.inStreet) moneyPops(EV_H, him, t, HALF, HALF); else moneyPops(EV_H, him, t, HALF, HALF); });
    if (t < 0.5) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, HALF * (1 - easeOut(prog(t, 0, 0.5)))); octx.fillRect(0, H - HALF * (1 - easeOut(prog(t, 0, 0.5))), W, HALF); }
    declined(t);
    const band = 230 * ease(prog(t, 20.4, 20.9)) * (1 - ease(prog(t, 22.5, 22.78)));
    const tagA = prog(t, 0.3, 0.6);
    if (!CLEAN) { octx.save(); octx.globalAlpha = tagA; halfTag('YOU', TT ? 190 : 70, false); halfTag('HIM', HALF + 115, true); octx.restore();
      const by = balAt(EV_Y, t), bh = balAt(EV_H, t); const ey = lastEv(EV_Y, t), eh = lastEv(EV_H, t);
      balance('BALANCE', by, TT ? 190 : 70, by < 0 ? RED : by < 300 ? '#ffb45a' : '#fff', tagA, ey ? pulse(t, ey.t + 0.15, 0.2) : 0);
      balance('BALANCE', bh, HALF + 115, GREEN, tagA, eh ? pulse(t, eh.t + 0.15, 0.2) : 0);
      captionC(A.cap, HALF - 90); captionC(B.cap, TT ? HALF + 250 : H - 90); }
    let punch = 0; if (t >= D1 && t < 19) punch = Math.exp(-((t - D1) % SEG) * 12); overlay('#fff', 0.08 * punch);
    seam(t, band);
    if (!CLEAN) { if (t < 20.4) pill(t < D1 ? 'PAYDAY' : `DAY ${dayNum(t)}`, t < D1 || dayNum(t) >= 30, prog(t, 0.2, 0.5), 1 + 0.1 * pulse(t, 0.3, 0.3) + 0.06 * punch);
      else { const bo = 1 - prog(t, 22.35, 22.55); const s1 = prog(t, 20.8, 21.1) * bo, s2 = prog(t, 21.6, 21.9) * bo; text('Same paycheck.', W / 2, HALF - 40, 62, 800, '#fff', 1, s1); text('Different choices.', W / 2, HALF + 45, 62, 800, RED, 1, s2, 'center', REDA(.9)); } }
    cracks2(t);
  } else {
    const S = fullScene(t); renderPass(S, 0, H, t);
    if (!CLEAN) { const a1 = prog(t, 23.4, 23.6) * (1 - prog(t, 25.3, 25.6)), a2 = prog(t, 25.7, 25.9) * (1 - prog(t, 27.9, 28.2));
      octx.save(); const sc = 1 + 0.12 * pulse(t, 23.4, 0.3); octx.translate(W / 2, 360); octx.scale(sc, sc); text("He didn't earn more.", 0, 0, 66, 800, '#fff', 1, a1); octx.restore();
      text('He just', W / 2, 320, 70, 800, '#fff', 1, a2); text('kept more.', W / 2, 410, 92, 900, RED, 2, a2, 'center', REDA(.95)); }
    const al = prog(t, 28.3, 28.45); if (al > 0) { overlay(RED, 0.3 * pulse(t, 28.3, 0.4)); if (!CLEAN) pill('DAY 1', true, al, 1.5 + 0.06 * Math.sin(t * 30), 360); }
  }
  overlay('#fff', 0.9 * pulse(t, D2, 0.3) + 0.3 * pulse(t, D1, 0.2));
  overlay('#000', prog(t, 29.2, 30));
  octx.save(); octx.globalAlpha = 0.05; octx.globalCompositeOperation = 'overlay'; const kk = Math.floor(t * 24); octx.drawImage(noiseCv, -rnd(kk) * 300, -rnd(kk + 1) * 500, W * 1.5, H * 1.5); octx.restore();
};
function cracks2(t) { const f = prog(t, 21.8, 22.78); if (f <= 0) return; const n = Math.floor(2 + f * 10);
  octx.save(); octx.strokeStyle = '#fff'; octx.shadowColor = 'rgba(255,255,255,.9)'; octx.shadowBlur = 20; octx.lineCap = 'round';
  for (let i = 0; i < n; i++) { let x = W / 2 + (rnd(i) - 0.5) * 120, y = HALF; const dir = rnd(i + 3) > 0.5 ? 1 : -1; const len = 80 + rnd(i + 7) * 420 * f; octx.lineWidth = 2 + 4 * (1 - i / 12); octx.beginPath(); octx.moveTo(x, y);
    let a = (rnd(i + 11) - 0.5) * 2.6 + (dir > 0 ? Math.PI / 2 : -Math.PI / 2); for (let s = 0; s < 6; s++) { a += (rnd(i * 13 + s) - 0.5) * 0.9; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; octx.lineTo(x, y); } octx.stroke(); }
  octx.restore(); }
window.ready = document.fonts.load('800 40px Inter').then(() => document.fonts.load('900 40px Inter')).then(() => true);
