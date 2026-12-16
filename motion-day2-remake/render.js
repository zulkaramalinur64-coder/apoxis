// Usage:
//   node render.js preview 1.0 4.2 ...   -> PNG stills into ./preview
//   node render.js video [out.mp4]       -> full 50s silent video, 1080x1920 @30fps
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const FPS = 30; let DUR = 50;
const mode = process.argv[2] || 'video';

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 960 } });
  await page.goto('file://' + path.join(__dirname, process.env.SCENE || 'scene.html'));
  await page.evaluate(() => window.ready);
  DUR = await page.evaluate(() => window.OUTDUR || 50);

  const grab = async (t, fmt) => {
    const url = await page.evaluate(([t, fmt]) => {
      window.frame(t, window.__S||6);
      return document.getElementById('c').toDataURL(fmt, 0.95);
    }, [t, fmt]);
    return Buffer.from(url.split(',')[1], 'base64');
  };

  if (mode === 'events') {
    fs.writeFileSync(path.join(__dirname, 'out', process.env.EVOUT || 'events.json'), JSON.stringify(await page.evaluate(() => window.EVENTS()), null, 1));
    fs.writeFileSync(path.join(__dirname, 'out', 'beats.json'), JSON.stringify(await page.evaluate(() => ({dur: window.OUTDUR, beats: window.BEATS()}))));
  } else if (mode === 'preview') {
    await page.evaluate(()=>{window.__S=1});
    const dir = path.join(__dirname, process.env.PREV || 'preview');
    fs.mkdirSync(dir, { recursive: true });
    for (const t of process.argv.slice(3).map(Number)) {
      fs.writeFileSync(path.join(dir, `t${t.toFixed(2)}.png`), await grab(t, 'image/png'));
    }
  } else {
    const out = process.argv[3] || path.join(__dirname, 'out', 'day1_silent.mp4');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = FPS * DUR;
    const A = +(process.argv[4] ?? 0), B = +(process.argv[5] ?? N);
    if (process.argv[6]) await page.evaluate(s => { window.__S = s }, +process.argv[6]);
    for (let i = A; i < B; i++) {
      const buf = await grab(i / FPS, 'image/jpeg');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`frame ${i}/${N}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('done', out);
  }
  await browser.close();
})();
