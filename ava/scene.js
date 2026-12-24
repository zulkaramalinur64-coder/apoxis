// Channel avatars in the duo2d style: COVER=cat|split|king node duo2d/render.js ava out.png 0 , then crop the square y 420..1500 (circle-safe).
//@include duo2d/kit.js
const DUR = 1, V = COVER || 'cat', AX = 540, AY = 960;
const bg = (a, b, ray, k = .55) => { const g = c.createRadialGradient(AX, AY, 60, AX, AY, 800); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); rays(AX, AY, 1300, ray, k, 1, 18); };
// draws the man so that his head centre lands on hx,hy
function bust(hx, hy, s, d, P, o) { const pr = man(-9000, 0, d, P, { t: 1.2, s, shadow: 0, ...o }); return man(hx - (pr.head[0] + 9000), hy - pr.head[1], d, P, { t: 1.2, s, shadow: 0, ...o }); }
function shades(x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); lp([[-46, -13], [50, -13], [50, -5], [-46, -5]], '#0b0d18'); for (const q of [-12, 26]) { c.beginPath(); c.moveTo(q - 18, -10); c.lineTo(q + 18, -10); c.lineTo(q + 15, 9); c.quadraticCurveTo(q, 19, q - 13, 9); c.closePath(); c.fillStyle = lgr(0, -10, 0, 15, '#0b0d18', '#26305a'); c.fill(); c.strokeStyle = '#0b0d18'; c.lineWidth = 3; c.stroke(); lp([[q - 9, -7], [q - 2, -7], [q - 8, 8], [q - 12, 5]], 'rgba(150,240,255,.75)'); } c.restore(); }
const stand = o => pose({ lean: .02, hd: -.03, hA: [30, 96], hB: [-20, 92], ...o });
const SC = {
  cat() { bg('#2fb8b0', '#04141c', '150,255,245', .5); const r = bust(520, 1055, 8.8, 1, stand({}), { band: COL.good, mood: 'smug', look: [.7, 0] }); shades(r.head[0] + 66, r.head[1] - 20, 4.9, -.05); kitten(r.head[0] - 20, r.head[1] - 215, 6.2, 1, .4, { mood: 0 }); },
  split() { bg('#ffc94a', '#2a1402', '255,240,170', .6); c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(600, 0); c.lineTo(480, 1920); c.lineTo(0, 1920); c.clip(); bg('#8a1f6a', '#0a0414', '255,70,120', .3); bust(442, 1030, 10.8, 1, stand({}), { band: '#ff2a3d', ink: 1, mood: 'smug', look: [.6, 0] }); c.restore(); c.save(); c.beginPath(); c.moveTo(600, 0); c.lineTo(1080, 0); c.lineTo(1080, 1920); c.lineTo(480, 1920); c.clip(); bust(442, 1030, 10.8, 1, stand({}), { band: COL.good, mood: 'firm', look: [.6, 0] }); c.restore(); line([[600, 0], [480, 1920]], '#fff', 10); glow(540, 960, 300, '255,255,255', .25); },
  king() { bg('#ffcf4a', '#3a1c02', '255,245,180', .7); bust(520, 1075, 9, 1, stand({}), { band: COL.good, mood: 'laugh', crown: 1.1 }); },
};
function draw() { SC[V](); }
