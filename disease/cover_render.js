const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html'); await p.evaluate(() => window.ready);
  for (const tt of [false, true]) {
    const url = await p.evaluate(tt => { coverDance(tt); return document.getElementById('c').toDataURL('image/png'); }, tt);
    fs.writeFileSync(`oblozhka_tanc_chuma${tt ? '_tiktok' : ''}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
