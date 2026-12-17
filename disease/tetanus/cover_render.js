const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/cover.html'); await p.evaluate(() => window.ready);
  for (const tt of [false, true]) {
    const url = await p.evaluate(tt => { coverTet(tt); return document.getElementById('c').toDataURL('image/png'); }, tt);
    fs.writeFileSync(`oblozhka_stolbnyak${tt ? '_tiktok' : ''}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
