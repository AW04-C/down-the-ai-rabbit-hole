const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h] of [[1920, 1080], [1280, 800], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ credits: (document.body.innerText.match(/Alex Whelan/g) || []).length, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth, footVisible: document.querySelector('.footnote').getBoundingClientRect().bottom <= innerHeight }));
    await p.screenshot({ path: `${process.argv[2]}/title-${w}.png` });
    await p.waitForTimeout(350); await p.click('#start'); await p.waitForTimeout(300);
    const next = await p.evaluate(() => S.screen);
    console.log(w + 'x' + h, JSON.stringify(r), 'start ->', next);
    await p.close();
  }
  await b.close(); console.log('errors:', errs.length ? errs : 'none');
})();
