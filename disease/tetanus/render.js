// node render.js stills 1,2,3 | node render.js video out.mp4 | node render.js cues
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html'); await p.evaluate(() => window.ready);
  const SD = '/tmp/claude-0/s/504424380147/scratchpad/tst';
  if (mode === 'stills') {
    fs.mkdirSync(SD, { recursive: true });
    for (const t of process.argv[3].split(',').map(Number)) {
      const url = await p.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', .8); }, t);
      fs.writeFileSync(`${SD}/f_${String(t).padStart(6, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
    }
  } else if (mode === 'cues') {
    fs.writeFileSync('cues.json', JSON.stringify(await p.evaluate(() => getCues())));
  } else {
    const out = process.argv[3], fps = 30; const dur = await p.evaluate(() => getCues().dur); const N = Math.round(dur * fps);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) {
      const url = await p.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, i / fps);
      if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 300 === 0) console.log('frame', i, '/', N);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
