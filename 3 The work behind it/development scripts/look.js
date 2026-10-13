const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('request failed: ' + r.url().slice(0, 60)));
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(900);
  const fonts = await p.evaluate(async () => { await document.fonts.ready; return { pixel: document.fonts.check('16px "Press Start 2P"'), russo: document.fonts.check('16px "Russo One"') }; });
  const buf = await p.screenshot({ path: process.argv[2] + '/b1-title.png' });
  const sample = await p.evaluate(async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const at = (px, py) => Array.from(x.getImageData(px, py, 1, 1).data.slice(0, 3)); return { horizon: at(40, Math.round(img.height * 0.6)), sunTop: at(Math.round(img.width / 2), Math.round(img.height * 0.35)), floor: at(1240, 700) }; }, buf.toString('base64'));
  console.log('fonts loaded:', JSON.stringify(fonts), '| composited pixels:', JSON.stringify(sample), '| errors:', errs.length ? errs : 'none');
  await b.close();
})();
