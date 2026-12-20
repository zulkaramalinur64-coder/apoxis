const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2160, height: 2160 } }); await p.goto('file://' + __dirname + '/' + (process.argv[3] || 'ava.html')); await p.waitForFunction('window.done'); await p.locator('#c').screenshot({ path: process.argv[2] }); await b.close(); })();
