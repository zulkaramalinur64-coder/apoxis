// Vertical 1080x1920 renderer for short.html, split across parallel workers.
// node render_short.js out.mp4 [workers]   |   node render_short.js --stills t1,t2 outDir
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const FPS = 30, SUB = 2;

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, process.env.PAGE || 'short.html') + '?render');
  await page.waitForFunction(() => window.ready === true);
  return page;
}
async function segment(i, from, to, file) {
  const browser = await chromium.launch(), page = await open(browser);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS * SUB), '-c:v', 'mjpeg', '-i', '-',
    '-vf', `tmix=frames=${SUB},framestep=${SUB}`, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = from * SUB; f < to * SUB; f++) {
    await page.evaluate(t => window.render(t), f / (FPS * SUB));
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`worker ${i}: ${f - from * SUB}/${(to - from) * SUB}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
}
(async () => {
  const a = process.argv.slice(2);
  if (a[0] === '--stills') {
    const browser = await chromium.launch(), page = await open(browser);
    fs.mkdirSync(a[2], { recursive: true });
    let n = 0;
    for (const t of a[1].split(',').map(Number)) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(a[2], `s${String(n++).padStart(3, '0')}.png`) });
    }
    return browser.close();
  }
  const out = path.resolve(a[0]), W = Number(a[1] || 4), total = 60 * FPS, segs = [];
  await Promise.all([...Array(W)].map((_, i) => {
    const s = `${out}.seg${i}.mp4`; segs.push(s);
    return segment(i, Math.round(total * i / W), Math.round(total * (i + 1) / W), s);
  }));
  fs.writeFileSync(out + '.txt', segs.map(s => `file '${s}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', out + '.txt', '-c', 'copy', out]);
  segs.concat(out + '.txt').forEach(s => fs.unlinkSync(s));
  console.log('done ->', out);
})();
