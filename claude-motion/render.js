// Renders index.html frame-by-frame into an MP4.
// Usage: node render.js [out.mp4] [fps]      |  node render.js --stills t1,t2,... (PNG previews)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('file://' + path.join(__dirname, process.env.PAGE || 'index.html') + '?render');
  await page.waitForFunction(() => window.ready === true);

  if (args[0] === '--stills') {
    const outDir = args[2] || path.join(__dirname, 'stills');
    fs.mkdirSync(outDir, { recursive: true });
    for (const t of args[1].split(',').map(Number)) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(outDir, `t${t.toFixed(2)}.png`) });
    }
    await browser.close();
    return;
  }

  const out = args[0] || path.join(__dirname, 'claude-motion.mp4');
  const fps = Number(args[1] || 30);
  const sub = Number(args[2] || 1); // sub-frames per output frame (motion blur)
  const duration = await page.evaluate(() => window.DURATION);
  const frames = Math.round(duration * fps * sub);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps * sub), '-c:v', 'mjpeg', '-i', '-', ...(sub > 1 ? ['-vf', `tmix=frames=${sub},framestep=${sub}`, '-r', String(fps)] : []),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.render(t), i / (fps * sub));
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${frames}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('done ->', out);
})();
