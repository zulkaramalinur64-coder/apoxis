const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/index.html'); await p.evaluate(() => window.ready);
  for (const n of ['A', 'B']) {
    const url = await p.evaluate(n => { window['cover' + n](); return document.getElementById('c').toDataURL('image/png'); }, n);
    fs.writeFileSync(`oblozhka_${n}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
