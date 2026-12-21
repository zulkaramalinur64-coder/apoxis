// node shoot.js WIDTH HEIGHT out.png [idpass]  — tiled render of scene.frag
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [W, H, out, id] = [+process.argv[2], +process.argv[3], process.argv[4], +(process.argv[5] || 0)];
  const b = await chromium.launch(); const p = await b.newPage(); p.setDefaultTimeout(0);
  await p.setContent('<canvas id=o></canvas>');
  const err = await p.evaluate(([src, W, H, id]) => {
    const T = 120, c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('webgl', { preserveDrawingBuffer: true });
    const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [g.FRAGMENT_SHADER, src]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) return g.getShaderInfoLog(h); g.attachShader(pr, h); }
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return 'link ' + g.getProgramInfoLog(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
    const o = document.getElementById('o'); o.width = W; o.height = H; const x = o.getContext('2d');
    g.uniform2f(g.getUniformLocation(pr, 'res'), W, H); g.uniform1f(g.getUniformLocation(pr, 'idpass'), id); const L = g.getUniformLocation(pr, 'off'); const px = new Uint8Array(4);
    window.tile = (i, j) => { g.uniform2f(L, i * T, H - (j + 1) * T); g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); x.drawImage(c, i * T, j * T); };
    return ''; }, [fs.readFileSync(__dirname + '/scene.frag', 'utf8'), W, H, id]);
  if (err) { console.log(err); process.exit(1); }
  for (let j = 0; j < H / 120; j++) await p.evaluate(([j, n]) => { for (let i = 0; i < n; i++) window.tile(i, j); }, [j, Math.ceil(W / 120)]);
  const u = await p.evaluate(() => document.getElementById('o').toDataURL('image/png')); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close();
})();
