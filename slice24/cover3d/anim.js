// node anim.js W H frame,frame|a-b  -> raw RGBA frames (bottom-up) on stdout; alpha: .5 character, 1 pizza
const { chromium } = require('playwright'); const fs = require('fs');
const c01 = x => Math.max(0, Math.min(1, x)), S = (t, a, b) => { const x = c01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
function state(t) {
  const TR = 4.6, amp = .04 + .06 * S(t, 0, 3.6), sh = t > 3.4 && t < TR ? .012 * Math.sin(t * 70) : 0;
  const rel = S(t, TR, TR + .22), fall = c01((t - TR - .05) / .42), eat = c01((t - 5.6) / 1.5), bite = Math.min(3, Math.floor(eat * 3.99)) / 3;
  let pzS = 1 - .55 * S(t, TR + .1, TR + .5); if (t > 5.6) pzS = .45 * (1 - bite) ; if (pzS < .05) pzS = 0;
  const chew = t > 5.15 && t < 7.3 ? Math.abs(Math.sin((t - 5.15) * 11)) : 0;
  return { sway: amp * Math.sin(t * 3.6 + .4 * Math.sin(t * 2)) * (1 - rel) + sh, rel, pzY: -.02 * rel - .0 * fall + (t > TR ? .25 * Math.sin(Math.PI * fall) * (1 - fall) : 0), pzS,
    lilY: -.24 * S(t, TR + .05, TR + .3) + .05 * Math.sin(t * 5) * (1 - rel), kick: .13 * Math.sin(t * 9) * (1 - rel), look: .26 * S(t, 5.0, 5.4),
    jaw: t < 5.05 ? .8 + .2 * Math.sin(t * 6) : t < 7.3 ? chew : .9, bob: t < TR ? .012 * Math.sin(t * 6) : .025 * chew * (t < 7.3 ? 1 : 0), wag: .13 * Math.sin(t * (t < TR ? 11 : 20)) };
}
(async () => {
  const [W, H] = [+process.argv[2], +process.argv[3]]; const a = process.argv[4]; let fr = a.split(',').map(Number); if (a.includes('-')) { const [x, y] = a.split('-').map(Number); fr = []; for (let i = x; i < y; i++) fr.push(i); }
  const b = await chromium.launch(); const p = await b.newPage(); p.setDefaultTimeout(0);
  const err = await p.evaluate(([src, W, H]) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('webgl', { preserveDrawingBuffer: true, alpha: true, antialias: false, depth: false });
    const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [g.FRAGMENT_SHADER, src]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) return g.getShaderInfoLog(h); g.attachShader(pr, h); }
    g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const u = n => g.getUniformLocation(pr, n); g.viewport(0, 0, W, H); g.uniform2f(u('res'), W, H); g.uniform2f(u('off'), 0, 0); g.enable(g.SCISSOR_TEST); const one = new Uint8Array(4), buf = new Uint8Array(W * H * 4);
    window.go = st => { for (const k in st) g.uniform1f(u(k), st[k]); for (let y = 0; y < H; y += 160) { g.scissor(0, y, W, 160); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, y, 1, 1, g.RGBA, g.UNSIGNED_BYTE, one); }
      g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, buf); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(new Blob([buf])); }); }; return ''; }, [fs.readFileSync(__dirname + '/scene_anim.frag', 'utf8'), W, H]);
  if (err) { console.error(err); process.exit(1); }
  for (const f of fr) { const B = Buffer.from(await p.evaluate(s => window.go(s), state(f / 30)), 'base64'); if (!process.stdout.write(B)) await new Promise(r => process.stdout.once('drain', r)); }
  await b.close();
})();
