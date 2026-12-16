// node render.js stills 1,2,3   |  node render.js video out.mp4 [fps]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('console', m => console.log('page:', m.text()));
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html');
  await p.evaluate(() => window.ready);
  if (mode === 'stills') {
    const ts = process.argv[3].split(',').map(Number);
    fs.mkdirSync('/tmp/claude-0/s/504424380147/scratchpad/st', { recursive: true });
    for (const t of ts) {
      const url = await p.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', .8); }, t);
      fs.writeFileSync(`/tmp/claude-0/s/504424380147/scratchpad/st/f_${t}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    }
  } else {
    const out = process.argv[3], fps = +(process.argv[4] || 30), N = Math.round(80 * fps);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) {
      const url = await p.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, i / fps);
      const ok = ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'));
      if (!ok) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 300 === 0) console.log('frame', i, '/', N);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
