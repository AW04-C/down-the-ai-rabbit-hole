const { chromium } = require('playwright');
const out = process.argv[2], url = 'http://127.0.0.1:8765/game.html';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h] of [[1920, 1080], [1280, 800], [1366, 657], [390, 844], [360, 740], [844, 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    p.on('pageerror', e => errs.push(w + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(w + ' console: ' + m.text()); });
    await p.goto(url); await p.waitForTimeout(900);
    const st = await p.evaluate(() => ({ flow: document.getElementById('app').classList.contains('flow'), on: document.body.classList.contains('attract-on'), sunTop: GEO.sunTop, hz: GEO.hz, R: GEO.R, sky: getComputedStyle(document.documentElement).getPropertyValue('--skyH') }));
    console.log(w + 'x' + h, JSON.stringify(st));
    await p.screenshot({ path: `${out}/t-${w}x${h}.png` });
    await p.close();
  }
  await b.close(); console.log('errors:', errs.length ? errs : 'none');
})();
