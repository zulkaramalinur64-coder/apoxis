// node cover_render.js A,B,C  → обычная версия и версия для TikTok (всё важное в зоне 3:4)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const names = (process.argv[2] || 'A,B,C').split(',');
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html'); await p.evaluate(() => window.ready);
  for (const n of names) for (const tt of [false, true]) {
    const url = await p.evaluate(([n, tt]) => { window['cover' + n](tt); return document.getElementById('c').toDataURL('image/png'); }, [n, tt]);
    fs.writeFileSync(`oblozhka_${n}${tt ? '_tiktok' : ''}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
