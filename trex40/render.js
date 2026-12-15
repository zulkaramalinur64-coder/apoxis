// node render.js out.mp4 [fps] [t0] [t1] [w] [h]   |   node render.js --stills dir t1,t2,... [w] [h]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(__dirname, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(__dirname) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  const a = process.argv.slice(2); const stills = a[0] === '--stills';
  const w = stills ? (a[3] || 1080) : (a[4] || 1080), h = stills ? (a[4] || 1920) : (a[5] || 1920);
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => { console.error('[pageerror]', e.message); process.exitCode = 1; });
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?w=${w}&h=${h}${process.env.Q ? '&' + process.env.Q : ''}`);
  await page.waitForFunction(() => window.renderFrame && window.ready, null, { timeout: 120000 });
  await page.evaluate(() => window.ready);
  const grab = t => page.evaluate(t => { renderFrame(t); return document.getElementById('out').toDataURL('image/jpeg', 0.93); }, t);
  if (stills) {
    fs.mkdirSync(a[1], { recursive: true });
    for (const t of a[2].split(',').map(Number)) { const s = Date.now(); const d = await grab(t); console.log('t', t, Date.now() - s, 'ms');
      fs.writeFileSync(path.join(a[1], `t${t.toFixed(2).padStart(6, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  } else {
    const out = a[0], fps = +(a[1] || 30), t0 = +(a[2] || 0), t1 = +(a[3] || 70);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round((t1 - t0) * fps); const st = Date.now();
    for (let i = 0; i < n; i++) {
      const d = await grab(t0 + i / fps);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 60 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - st) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close(); srv.close();
})();
