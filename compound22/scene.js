// ================= 1% vs 0% — compound effect. 0% laughs and scrolls; 1% adds one coin a day, his tower explodes to x37.78 and lifts him to the top. 22 s =================
const BLOOMK = 0.7, TEND = 22, DY0 = 1.0, DY1 = 17.4, T_WIN = 17.6;
lanePools([['W', WX, 0xffd2a0], ['R', RX, 0xd8fbff]]);
const dayAt = t => Math.round(1 + 364 * clamp((t - DY0) / (DY1 - DY0)));
const mult = d => Math.pow(1.01, d);
const towerH = t => 0.09 * mult(1 + 364 * clamp((t - DY0) / (DY1 - DY0)));
// ---------- coin towers ----------
const coinT = TX(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 8) { const gr = g.createLinearGradient(0, y, 0, y + 8); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(0.5, '#e8a72a'); gr.addColorStop(1, '#8a5a10'); g.fillStyle = gr; g.fillRect(0, y, w, 8); } }, [6, 1]);
const coinM = std(0xffffff, 0.3, 0.7, { map: coinT, emissive: 0xffa21e, emissiveIntensity: 0.35 }); const coinTopM = std(0xffc94a, 0.25, 0.8, { emissive: 0xffa21e, emissiveIntensity: 0.4 });
const dullM = std(0x6a5a3a, 0.6, 0.5); const dullTopM = std(0x7a6a4a, 0.6, 0.5);
function tower(x, side, top) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 40, 1, true), side); c.position.y = 0.5; c.castShadow = c.receiveShadow = true; g.add(c);
  const tp = new THREE.Mesh(new THREE.CircleGeometry(0.34, 40), top); tp.rotation.x = -Math.PI / 2; tp.position.y = 1.0005; g.add(tp); g.position.set(x, 0, 0.05); scene.add(g); return g; }
const TW_R = tower(RX, coinM, coinTopM), TW_W = tower(WX + 0.55, dullM, dullTopM);
const GOLDL = new THREE.PointLight(0xffb43a, 2, 7, 1.5); scene.add(GOLDL);
// ---------- poses ----------
const PLACE = u => { const b = Math.sin(Math.PI * u); return { lean: 0.95 * b, head: -0.3 * b, py: -0.12 * b, L: [0.75 * b, -0.95 * b, 0.16], R: [0.75 * b, -0.95 * b, 0.16], aL: [0.05 + 0.9 * b, 0.25, 0.15, 0], aR: [0.05 + 1.15 * b, 0.2, 0.15, 0] }; };
const LAUGHP = t => ({ lean: -0.25 + 0.06 * Math.sin(t * 22), head: -0.35 + 0.08 * Math.sin(t * 22), py: 0, L: [0.05, 0, 0.18], R: [0.05, 0, 0.18], aL: [0.55, 0.35, 1.7, 0], aR: [1.45, 0.15, 0.1, 0] });
const SITPH = t => ({ lean: 0.12, head: 0.45, py: -0.33, L: [1.45, -1.55, 0.3], R: [1.4, -1.45, 0.3], aL: [0.6, 0.25, 1.2, 0], aR: [0.75, 0.15, 1.75, 0] });
const SITUP = t => ({ lean: -0.15, head: -0.65, py: -0.33, L: [1.45, -1.55, 0.3], R: [1.4, -1.45, 0.3], aL: [0.3, 0.35, 0.4, 0], aR: [0.5, 0.25, 1.2, 0] });
const SHOCKUP = t => ({ lean: -0.2, head: -0.7, py: 0, L: [0.1, -0.05, 0.2], R: [0, 0, 0.2], aL: [0.4, 0.5, 2.0, 0], aR: [0.4, 0.5, 2.0, 0] });
const VICT = t => ({ lean: -0.08, head: -0.3, py: 0, L: [0.05, 0, 0.2], R: [0.05, 0, 0.2], aL: [0.1, 2.6 + 0.08 * Math.sin(t * 6), 0, 0.15], aR: [0.1, 2.6 + 0.08 * Math.sin(t * 6 + 1), 0, 0.15] });
WR.shades = false;
// place cycle: period shrinks as days speed up
const cycPh = t => { if (t < 0.5) return 0; const r = 1.3 + 0.5 * prog(t, 2, 8); let ph = 0, tt = 0.5; return (t - 0.5) * r; };
const WK = [[0, STANDB], [0.9, t => LAUGHP(t)], [3.4, t => LAUGHP(t)], [4.2, SITPH], [14.2, SITPH], [14.9, SITUP], [T_WIN - 0.2, SITUP], [T_WIN + 0.5, SHOCKUP]];
function placeAll(t) {
  const h = towerH(t); TW_R.children[0].scale.y = h; TW_R.children[0].position.y = h / 2; TW_R.children[1].position.y = h + 0.0005; coinT.repeat.set(6, Math.max(1, h / 0.11));
  TW_W.children[0].scale.y = 0.09; TW_W.children[0].position.y = 0.045; TW_W.children[1].position.y = 0.0905;
  // 0%
  const wp = breathe(keyed(WK, t), t); WR.phoneOn = t > 3.9 && t < 15.2; const wf = t > 14.5 ? nrm3([0.8, 0, 0.6]) : nrm3([0.35, 0, 1]);
  putChar(WR, wp, [WX - 0.12, 0, 0], wf); WR.grey = 0.6 * prog(t, 8, 12) * (1 - prog(t, T_WIN, T_WIN + 0.6)) ;
  // 1%
  let rp; if (t < T_WIN - 0.3) { const ph = cycPh(t), u = ph - Math.floor(ph); rp = mixPose(STANDB, PLACE(u), prog(t, 0.4, 0.8)); } else rp = mixPose(STANDB, VICT(t), ease(prog(t, T_WIN - 0.3, T_WIN + 0.3)));
  putChar(RT, breathe(rp, t, 0.5), [RX, h, 0.05], nrm3([-0.3, 0, 1]));
  RT.glowK = 0.35 + 0.5 * prog(t, T_WIN, T_WIN + 0.4); RT.glowCol = t > T_WIN ? 'rgba(255,200,90,0.7)' : 'rgba(80,225,235,0.55)';
  GOLDL.position.set(RX, h + 0.4, 0.8); GOLDL.intensity = 1.5 + 0.12 * mult(dayAt(t)) + 6 * prog(t, T_WIN, T_WIN + 0.4);
  coinM.emissiveIntensity = 0.12 + 0.004 * mult(dayAt(t)) + 0.35 * prog(t, T_WIN, T_WIN + 0.4);
  // lights follow the tower top
  SPOTS.R.position.set(RX, h + 6.5, 1.0); SPOTS.R.target.position.set(RX, h, 0); CONES.R.position.set(RX, h + 3.5, 0); POOLS.R.position.y = h + 0.006;
  const wd = prog(t, 6, 12); SPOTS.W.intensity = lerp(110, 50, wd); POOLS.W.material.opacity = lerp(0.35, 0.15, wd);
}
// ---------- fx ----------
function events(t) { const h = towerH(t);
  if (t > 0.5 && t < T_WIN - 0.3) { const ph = cycPh(t), k = Math.floor(ph), tk = 0.5 + (k + 0.5) / (1.3 + 0.5 * prog(t, 2, 8)); if (t > tk && t < tk + 0.5) fx.push(['burst', RX, h + 0.02, 0.3, tk, 8 + Math.min(20, dayAt(t) / 10), '#ffd070', 0.12 + 0.002 * dayAt(t)]); }
  fx.push(['glow', RX, h, 0.3, 0.5 + 0.02 * mult(dayAt(t)), 'rgba(255,190,70,0.4)', 0.35 + 0.3 * prog(t, T_WIN, T_WIN + 0.3)]);
  if (t > T_WIN && t < T_WIN + 1) { fx.push(['burst', RX, h + 0.4, 0.2, T_WIN, 70, '#ffd070', 1.1]); }
  if (t > T_WIN) fx2.push(['motes', '#ffd27a', '#ffe9b0', 46, -60]);
  // coins flying up along the tower while it grows fast
  if (t > 9 && t < T_WIN) for (let i = 0; i < 6; i++) { const p = (t * 1.4 + i / 6) % 1; fx.push(['glow', RX + 0.4 * Math.sin(i * 2.1 + t), h * p, 0.35, 0.12, 'rgba(255,220,120,0.8)', 0.6 * (1 - p)]); }
}
function UI(t) { if (CLEAN) return; const a = prog(t, 0.05, 0.5); octx.save(); octx.globalAlpha = a; const h = towerH(t); const d = dayAt(t);
  const wg = 0.6 * prog(t, 8, 12); conceptTag(WX - 0.12, 3.1, '0%', 'x1.00', mixHex(WCOL, GREYC, wg), mixHex(WSUB, GREYC, wg), 0);
  const pg = prog(t, T_WIN, T_WIN + 0.4); const v = t > DY1 ? 37.78 : mult(d); conceptTag(RX, h + 3.1, '1%', 'x' + v.toFixed(2), mixHex(RCOL, GOLDC, pg), mixHex(RSUB, GOLDS, pg), 1.2 * pulse(t, T_WIN, 0.3));
  text(`DAY ${d}`, W / 2, TT ? 300 : 230, 40, 900, '#ffffff', 6, 0.85, 'center', 'rgba(0,0,0,.9)'); octx.restore(); }
// ---------- camera: pulls out and up as the tower grows ----------
function CAMF(t) { const h = towerH(t); const fin = ease(prog(t, T_WIN - 0.2, T_WIN + 2)); const d = 9.0 + 1.25 * h + 0.6 * prog(t, 0, 8); const ly = 1.5 + 0.55 * h;
  return { cp: [0.15 * h / 3.4, ly + 0.3, d - 0.8 * fin], look: [0.25 * h / 3.4, ly, 0], fov: 50 }; }
SHAKE = t => 0.004 + 0.05 * pulse(t, T_WIN, 0.3);
window.renderFrame = function (t) {
  frameBegin(t); fx = []; fx2 = []; reset(); placeAll(t); events(t);
  render3D(CAMF(t), SHAKE(t), BLOOMK);
  goldRays(RX, towerH(t) + 1.0, -0.3, prog(t, T_WIN, T_WIN + 0.5), t); drawFx(t); drawChars(t); drawFx2(t);
  vignette(0.55); UI(t);
  frameEnd(t, 0.12 * pulse(t, T_WIN, 0.2)); overlay('#000', Math.max(prog(t, 21.2, 22.0), t < 0.25 ? 1 - t / 0.25 : 0));
};
