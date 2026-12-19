// ================= TALENT vs PRACTICE — talent starts 5 steps up and naps; practice adds one step a day, walks past and up into the light while talent's steps crumble. 22 s =================
const BLOOMK = 0.7, TEND = 22, SH = 0.22, SD = 0.34, NSTEP = 17, Z0 = 0.35, T_CRUMB = 12.7, T_WIN = 17.5;
curtain.position.z = -9; curtain.scale.set(1.4, 1.6, 1);
lanePools([['W', WX, 0xffd2a0], ['R', RX, 0xd8fbff]]);
for (const k in CONES) CONES[k].visible = false;
const yS = i => i * SH, zS = i => Z0 - (i - 0.5) * SD;
// ---------- staircases ----------
const stepGoldT = TX(128, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd970'); gr.addColorStop(1, '#b07a14'); g.fillStyle = gr; g.fillRect(0, 0, w, h); speck(g, w, h, 600, 0.12); });
const stepM = std(0xffffff, 0.35, 0.55, { map: stepGoldT, emissive: 0xffa21e, emissiveIntensity: 0.18 });
const talT = TX(128, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb36a'); gr.addColorStop(1, '#a8501a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); speck(g, w, h, 600, 0.12); });
const talM = std(0xffffff, 0.3, 0.6, { map: talT, emissive: 0xff7a20, emissiveIntensity: 0.2 });
const edgeR = EM(0xffe08a, 1.6), edgeW = EM(0xffa060, 1.4);
function makeStep(x, i, mat, edge) { const g = new THREE.Group(); const h = yS(i); const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, SD), mat); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.025), edge); e.position.set(0, h, SD / 2); g.add(e); g.position.set(x, 0, zS(i)); scene.add(g); return g; }
const RSTEPS = []; for (let i = 1; i <= NSTEP; i++) RSTEPS.push(makeStep(RX, i, stepM, edgeR));
const WSTEPS = []; for (let i = 1; i <= 5; i++) WSTEPS.push(makeStep(WX, i, talM, edgeW));
// glowing doorway of light at the top of practice's stairs
const doorM = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false });
const DOORL = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.6), doorM); DOORL.position.set(RX, yS(NSTEP) + 0.8, zS(NSTEP) - SD / 2 + 0.02); scene.add(DOORL);
const landing = new THREE.Mesh(new THREE.BoxGeometry(0.95, yS(NSTEP), 1.2), stepM); landing.position.set(RX, yS(NSTEP) / 2, zS(NSTEP) - SD / 2 - 0.6); landing.castShadow = landing.receiveShadow = true; scene.add(landing); landing.visible = false;
const GOLDL = new THREE.PointLight(0xffb43a, 0, 8, 1.4); scene.add(GOLDL);
// ---------- practice: one step per "day", accelerating ----------
function stepPh(t) { const a = 0.7, b = 1.35; if (t < 0.6) return 0; let p = a * (t - 0.6); p += (b - a) * (t < 3 ? 0 : t < 11 ? (t - 3) ** 2 / 16 : 4 + (t - 11)); return p; }
const nBuilt = t => Math.min(NSTEP, Math.floor(stepPh(t)) + 1);
function pracS(t) { const ph = stepPh(t); if (ph >= NSTEP) return NSTEP + Math.min(0.6, (ph - NSTEP) * 0.5); const k = Math.floor(ph), f = ph - k; return k + ease(clamp((f - 0.15) / 0.55)); }
const posOn = (x, s) => { const i = Math.floor(s), f = s - i; const y = yS(i) + SH * ease(clamp((f - 0.3) / 0.4)); return [x, Math.min(yS(NSTEP), y), zS(Math.max(0.5, s)) + 0.02]; };
// ---------- poses ----------
const CROSS = t => ({ lean: -0.08, head: -0.15, py: 0, L: [0.05, 0, 0.18], R: [-0.05, 0, 0.18], aL: [0.85, 0.2, 2.2, 0], aR: [0.95, 0.15, 2.0, 0] });
const LAUGHT = t => ({ lean: -0.25 + 0.06 * Math.sin(t * 22), head: -0.35 + 0.08 * Math.sin(t * 22), py: 0, L: [0.05, 0, 0.18], R: [0.05, 0, 0.18], aL: [0.55, 0.35, 1.7, 0], aR: [1.45, 0.15, 0.1, 0] });
const SITEDGE = t => ({ lean: -0.1, head: 0.05, py: -0.39, L: [1.5, -1.45, 0.2], R: [1.45, -1.3, 0.2], aL: [0.3, 0.35, 0.3, 0], aR: [0.5, 0.3, 1.6, 0] });
const NAP = t => ({ lean: -1.5, head: 0.05 + 0.02 * Math.sin(t * 2), py: -0.4, L: [0.1, -0.2, 0.15], R: [0.3, -0.5, 0.15], aL: [2.9, 0.4, 1.9, 0], aR: [2.8, 0.4, 1.9, 0] });
const FALLP = t => ({ lean: -0.6, head: 0.4, py: -0.1, L: [0.8, -0.4, 0.3], R: [0.3, -0.9, 0.3], aL: [1.6, 0.9, 0.3, 0], aR: [2.2, 0.7, 0.3, 0] });
const DAZED = t => ({ lean: 0.2, head: 0.45 + 0.05 * Math.sin(t * 3), py: -0.38, L: [1.35, -1.25, 0.35], R: [1.45, -1.6, 0.3], aL: [0.75, 0.35, 0.6, 0], aR: [0.3, 0.6, 2.4, 0] });
const LOOKU = t => ({ lean: -0.15, head: -0.6, py: -0.38, L: [1.35, -1.25, 0.35], R: [1.45, -1.6, 0.3], aL: [-0.4, 0.35, 0.2, 0], aR: [-0.4, 0.35, 0.2, 0] });
const VICT = t => ({ lean: -0.08, head: -0.3, py: 0, L: [0.05, 0, 0.2], R: [0.05, 0, 0.2], aL: [0.1, 2.6 + 0.08 * Math.sin(t * 6), 0, 0.15], aR: [0.1, 2.6 + 0.08 * Math.sin(t * 6 + 1), 0, 0.15] });
const WK = [[0, CROSS], [1.0, LAUGHT], [3.0, LAUGHT], [3.6, CROSS], [4.3, SITEDGE], [8.2, SITEDGE], [8.9, NAP], [T_CRUMB, NAP]];
const WPOS = [WX, yS(5), zS(5) + 0.02];
function placeAll(t) {
  // practice's steps pop in
  const nb = nBuilt(t); RSTEPS.forEach((g, i) => { const tb = stepTime(i); const u = prog(t, tb, tb + 0.25); g.visible = i < nb && t > 0.3; g.scale.set(1, Math.max(0.02, easeOut(u)), 1); });
  landing.visible = t > stepTime(NSTEP - 1) + 0.2;
  // talent's steps crumble from the top
  WSTEPS.forEach((g, i) => { const tc = T_CRUMB + (4 - i) * 0.12; const u = prog(t, tc, tc + 0.6); g.position.y = -yS(i + 1) * 0.9 * u * u; g.rotation.z = (i % 2 ? 1 : -1) * 0.25 * u; g.visible = u < 1; });
  talM.emissiveIntensity = 0.2 * (1 - prog(t, T_CRUMB - 0.3, T_CRUMB)); edgeW.emissiveIntensity = 1.4 * (1 - prog(t, T_CRUMB - 0.5, T_CRUMB + 0.2)) * (t > T_CRUMB - 0.5 && t < T_CRUMB ? (Math.sin(t * 60) > 0 ? 1 : 0.2) : 1);
  // talent
  let wp, wpos = WPOS.slice(), wf = nrm3([0.2, 0, 1]);
  if (t < T_CRUMB) wp = keyed(WK, t); else if (t < T_CRUMB + 0.8) { const u = prog(t, T_CRUMB + 0.15, T_CRUMB + 0.75); wp = mixPose(NAP(t), FALLP(t), ease(prog(t, T_CRUMB, T_CRUMB + 0.3))); wpos = [WX, lerp(yS(5), 0, u * u), lerp(zS(5), 0.1, u)]; }
  else { wpos = [WX, 0, 0.1]; wp = t < 17.6 ? mixPose(FALLP(t), DAZED(t), ease(prog(t, T_CRUMB + 0.8, T_CRUMB + 1.3))) : mixPose(DAZED(t), LOOKU(t), ease(prog(t, 17.6, 18.3))); wf = t > 17.6 ? nrm3([0.6, 0, 0.2]) : nrm3([0.3, 0, 1]); }
  putChar(WR, breathe(wp, t), wpos, wf); WR.grey = 0.8 * prog(t, T_CRUMB + 0.5, T_CRUMB + 1.4);
  // practice: climbs, faces away from camera while climbing
  const s = pracS(t); const p = posOn(RX, s); let rp; const f0 = Math.floor(stepPh(t)), fr = stepPh(t) - f0; const moving = fr > 0.15 && fr < 0.7 && s < NSTEP;
  if (t < 0.6) rp = STANDB; else if (s < NSTEP) { const g = gaitPose((t * 7.5), false); rp = mixPose({ ...STANDB, lean: 0.1, head: -0.15 }, { ...g, lean: 0.2, head: -0.1 }, moving ? 1 : 0.15); }
  else rp = mixPose({ ...STANDB }, VICT(t), ease(prog(t, T_WIN - 0.2, T_WIN + 0.4)));
  const rf = t < 0.4 ? [0, 0, 1] : (s < NSTEP + 0.3 ? [0, 0, -1] : nrm3([0, 0, lerp(-1, 1, ease(prog(t, T_WIN - 0.3, T_WIN + 0.5)))]));
  putChar(RT, breathe(rp, t, 0.5), p, rf.every(v => Math.abs(v) < 1e-3) ? [0, 0, 1] : rf);
  RT.glowK = 0.35 + 0.5 * prog(t, T_WIN, T_WIN + 0.4); RT.glowCol = t > T_WIN ? 'rgba(255,200,90,0.7)' : 'rgba(80,225,235,0.55)';
  // lights follow the climbers
  SPOTS.R.position.set(RX, p[1] + 6.5, p[2] + 1.0); SPOTS.R.target.position.set(RX, p[1], p[2]); POOLS.R.position.set(RX, p[1] + 0.005, p[2]); POOLS.R.scale.setScalar(0.6);
  SPOTS.W.position.set(WX, wpos[1] + 6.5, wpos[2] + 1.0); SPOTS.W.target.position.set(WX, wpos[1], wpos[2]); POOLS.W.position.set(WX, Math.max(0, wpos[1]) + 0.005, wpos[2]); POOLS.W.scale.setScalar(0.6);
  const wd = prog(t, T_CRUMB, T_CRUMB + 1.0); SPOTS.W.intensity = lerp(110, 45, wd);
  const lk = prog(t, T_WIN - 0.6, T_WIN + 0.2); doorM.opacity = 0.9 * lk; GOLDL.position.set(RX, yS(NSTEP) + 1.0, zS(NSTEP) + 0.3); GOLDL.intensity = 14 * lk; stepM.emissiveIntensity = 0.18 + 0.25 * lk;
}
function stepTime(i) { let lo = 0, hi = TEND; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (nBuilt(m) < i + 1) lo = m; else hi = m; } return hi; }
// ---------- fx ----------
function events(t) { const nb = nBuilt(t);
  for (let i = Math.max(0, nb - 2); i < nb; i++) { const tb = stepTime(i); if (t > tb && t - tb < 0.6) fx.push(['burst', RX, yS(i + 1), zS(i + 1) + SD / 2, tb, 14, '#ffd070', 0.18]); }
  if (t > T_CRUMB && t < T_CRUMB + 2) { fx.push(['debris', WX, 0.6, zS(3), T_CRUMB + 0.2, 30, 0.8, ['#a8501a', '#ffb36a', '#5a3018', '#7a4a20']]); fx.push(['dust', WX, 0.05, zS(3), T_CRUMB + 0.5, 0.8, '140,110,90']); }
  if (t > T_WIN && t < T_WIN + 1) fx.push(['burst', RX, yS(NSTEP) + 1.0, zS(NSTEP), T_WIN, 70, '#ffd070', 1.1]);
  if (t > T_WIN) fx2.push(['motes', '#ffd27a', '#ffe9b0', 44, -55]);
}
function UI(t) { if (CLEAN) return; const a = prog(t, 0.05, 0.5); octx.save(); octx.globalAlpha = a;
  const wg = 0.8 * prog(t, T_CRUMB + 0.5, T_CRUMB + 1.4); const wy = t < T_CRUMB ? yS(5) : lerp(yS(5), 0, prog(t, T_CRUMB + 0.15, T_CRUMB + 0.75)); const wz = t < T_CRUMB ? zS(5) : lerp(zS(5), 0.1, prog(t, T_CRUMB + 0.15, T_CRUMB + 0.75));
  const wst = t < T_CRUMB + 0.3 ? 5 : Math.max(0, 5 - Math.floor(prog(t, T_CRUMB + 0.3, T_CRUMB + 1.0) * 5));
  conceptTag(WX, wy + 2.75, 'TALENT', 'STEP ' + wst, mixHex(WCOL, GREYC, wg), mixHex(WSUB, GREYC, wg), 0, 58, wz);
  const s = pracS(t), p = posOn(RX, s); const pg = prog(t, T_WIN, T_WIN + 0.4); conceptTag(RX, p[1] + 2.75, 'PRACTICE', 'STEP ' + Math.min(NSTEP, Math.max(0, Math.round(s))), mixHex(RCOL, GOLDC, pg), mixHex(RSUB, GOLDS, pg), 1.2 * pulse(t, T_WIN, 0.3), 58, p[2]); octx.restore(); }
// ---------- camera: rises with the climb ----------
function CAMF(t) { const s = Math.min(NSTEP, pracS(t)); const u = s / NSTEP; const ly = lerp(1.4, 3.0, u), lz = lerp(-0.6, -2.6, u); const d = lerp(9.6, 11.8, u);
  return { cp: [0, ly + lerp(0.6, 1.3, u), lz + d], look: [0, ly, lz], fov: 50 }; }
SHAKE = t => 0.004 + 0.04 * pulse(t, T_CRUMB + 0.6, 0.25) + 0.05 * pulse(t, T_WIN, 0.3);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  goldRays(RX, yS(NSTEP) + 1.0, zS(NSTEP) - 0.2, prog(t, T_WIN, T_WIN + 0.5), t, 3.4); drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.55); UI(t);
  frameEnd(t, 0.12 * pulse(t, T_WIN, 0.2)); overlay('#000', Math.max(prog(t, 21.2, 22.0), t < 0.25 ? 1 - t / 0.25 : 0));
};
